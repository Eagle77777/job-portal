"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { requireEmployer } from "@/lib/session";
import { APPLICATION_STATUSES, RESUME_MAX_BYTES, RESUME_TYPES } from "@/lib/constants";

export type ApplyState = {
  error?: string;
  success?: { reference: number; email: string };
  values?: Record<string, string>;
};

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function applyToJob(_: ApplyState, fd: FormData): Promise<ApplyState> {
  const jobId = Number(fd.get("job_id"));
  const values = {
    full_name: str(fd, "full_name"),
    email: str(fd, "email").toLowerCase(),
    phone: str(fd, "phone"),
    cover_letter: str(fd, "cover_letter"),
  };

  const [job] = await sql<{ is_open: boolean }>("SELECT is_open FROM jobs WHERE id = $1", [jobId]);
  if (!job) return { error: "This job no longer exists.", values };
  if (!job.is_open) return { error: "This job has stopped accepting applications.", values };

  if (values.full_name.length < 2) return { error: "Enter your full name.", values };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    return { error: "Enter a valid email address.", values };
  if (values.phone && !/^[+\d][\d\s-]{7,15}$/.test(values.phone))
    return { error: "Enter a valid phone number, or leave it blank.", values };
  if (values.cover_letter.length > 4000)
    return { error: "Keep the cover letter under 4,000 characters.", values };

  const resume = fd.get("resume");
  if (!(resume instanceof File) || resume.size === 0)
    return { error: "Attach your resume as a PDF or Word file.", values };
  const ext = resume.name.split(".").pop()?.toLowerCase() ?? "";
  const mimeOk = resume.type in RESUME_TYPES;
  const extOk = Object.values(RESUME_TYPES).includes(ext);
  if (!mimeOk && !extOk) return { error: "Resumes must be PDF, DOC or DOCX files.", values };
  if (resume.size > RESUME_MAX_BYTES)
    return { error: "Your resume is larger than 2 MB. Export a smaller PDF and try again.", values };

  const dupe = await sql("SELECT 1 FROM applications WHERE job_id=$1 AND email=$2", [
    jobId,
    values.email,
  ]);
  if (dupe.length) return { error: "You have already applied to this job with this email.", values };

  const data = Buffer.from(await resume.arrayBuffer()).toString("base64");
  const mime =
    mimeOk ? resume.type : Object.keys(RESUME_TYPES).find((k) => RESUME_TYPES[k] === ext)!;

  const [row] = await sql<{ id: number }>(
    `INSERT INTO applications (job_id, full_name, email, phone, cover_letter,
       resume_filename, resume_mime, resume_size, resume_data)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
    [
      jobId,
      values.full_name,
      values.email,
      values.phone || null,
      values.cover_letter || null,
      resume.name.slice(0, 200),
      mime,
      resume.size,
      data,
    ],
  );
  revalidatePath("/employer", "layout");
  return { success: { reference: row.id, email: values.email } };
}

export async function updateApplicationStatus(fd: FormData) {
  const employer = await requireEmployer();
  const id = Number(fd.get("id"));
  const status = String(fd.get("status"));
  if (!(APPLICATION_STATUSES as readonly string[]).includes(status)) return;
  await sql(
    `UPDATE applications a SET status = $1
     FROM jobs j WHERE a.id = $2 AND a.job_id = j.id AND j.employer_id = $3`,
    [status, id, employer.id],
  );
  revalidatePath("/employer", "layout");
}

export type TrackState = {
  error?: string;
  result?: {
    reference: number;
    title: string;
    company_name: string;
    status: string;
    applied: string;
  }[];
};

export async function trackApplications(_: TrackState, fd: FormData): Promise<TrackState> {
  const email = str(fd, "email").toLowerCase();
  const reference = Number(str(fd, "reference").replace(/^#/, ""));
  if (!email || !Number.isInteger(reference) || reference <= 0)
    return { error: "Enter the email you applied with and your application reference number." };

  // The reference proves the person holds the confirmation; with it we show all
  // applications made with the same email.
  const owns = await sql("SELECT 1 FROM applications WHERE id=$1 AND email=$2", [reference, email]);
  if (!owns.length)
    return { error: "No application matches that email and reference number. Check both and try again." };

  const rows = await sql<{
    reference: number;
    title: string;
    company_name: string;
    status: string;
    created_at: Date | string;
  }>(
    `SELECT a.id AS reference, j.title, e.company_name, a.status, a.created_at
     FROM applications a JOIN jobs j ON j.id = a.job_id JOIN employers e ON e.id = j.employer_id
     WHERE a.email = $1 ORDER BY a.created_at DESC`,
    [email],
  );
  return {
    result: rows.map((r) => ({
      reference: r.reference,
      title: r.title,
      company_name: r.company_name,
      status: r.status,
      applied: new Date(r.created_at).toISOString(),
    })),
  };
}
