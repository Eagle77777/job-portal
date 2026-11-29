"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { requireEmployer } from "@/lib/session";
import { CATEGORIES, EXPERIENCE_LEVELS, JOB_TYPES, WORK_MODES } from "@/lib/constants";

export type JobFormState = { error?: string; values?: Record<string, string> };

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

/** Parse a salary typed in lakhs per annum ("12" or "12.5") into rupees. */
function lpaToRupees(raw: string): number | null | "invalid" {
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > 1000) return "invalid";
  return Math.round(n * 100000);
}

export async function saveJob(_: JobFormState, fd: FormData): Promise<JobFormState> {
  const employer = await requireEmployer();
  const id = Number(fd.get("id")) || null;
  const values = {
    title: str(fd, "title"),
    location: str(fd, "location"),
    work_mode: str(fd, "work_mode"),
    job_type: str(fd, "job_type"),
    category: str(fd, "category"),
    experience_level: str(fd, "experience_level"),
    salary_min: str(fd, "salary_min"),
    salary_max: str(fd, "salary_max"),
    description: str(fd, "description"),
    requirements: str(fd, "requirements"),
  };

  if (values.title.length < 3) return { error: "Enter a job title.", values };
  if (!values.location) return { error: "Enter a location, or “Remote”.", values };
  if (!(WORK_MODES as readonly string[]).includes(values.work_mode))
    return { error: "Choose a work mode.", values };
  if (!(JOB_TYPES as readonly string[]).includes(values.job_type))
    return { error: "Choose a job type.", values };
  if (!(CATEGORIES as readonly string[]).includes(values.category))
    return { error: "Choose a category.", values };
  if (!(EXPERIENCE_LEVELS as readonly string[]).includes(values.experience_level))
    return { error: "Choose an experience level.", values };
  const min = lpaToRupees(values.salary_min);
  const max = lpaToRupees(values.salary_max);
  if (min === "invalid" || max === "invalid")
    return { error: "Enter salary in lakhs per annum, for example 12 or 12.5.", values };
  if (min && max && min > max)
    return { error: "The minimum salary is higher than the maximum.", values };
  if (values.description.length < 30)
    return { error: "Describe the role in at least 30 characters.", values };

  const fields = [
    values.title,
    values.location,
    values.work_mode,
    values.job_type,
    values.category,
    values.experience_level,
    min,
    max,
    values.description,
    values.requirements || null,
  ];

  let jobId = id;
  if (id) {
    const updated = await sql(
      `UPDATE jobs SET title=$1, location=$2, work_mode=$3, job_type=$4, category=$5,
         experience_level=$6, salary_min=$7, salary_max=$8, description=$9, requirements=$10,
         updated_at=now()
       WHERE id=$11 AND employer_id=$12 RETURNING id`,
      [...fields, id, employer.id],
    );
    if (!updated.length) return { error: "This job no longer exists.", values };
  } else {
    const [row] = await sql<{ id: number }>(
      `INSERT INTO jobs (title, location, work_mode, job_type, category, experience_level,
         salary_min, salary_max, description, requirements, employer_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
      [...fields, employer.id],
    );
    jobId = row.id;
  }
  revalidatePath("/", "layout");
  redirect(`/employer/dashboard?saved=${jobId}`);
}

export async function setJobOpen(fd: FormData) {
  const employer = await requireEmployer();
  const id = Number(fd.get("id"));
  const open = fd.get("open") === "true";
  await sql("UPDATE jobs SET is_open=$1, updated_at=now() WHERE id=$2 AND employer_id=$3", [
    open,
    id,
    employer.id,
  ]);
  revalidatePath("/", "layout");
}

export async function deleteJob(fd: FormData) {
  const employer = await requireEmployer();
  const id = Number(fd.get("id"));
  await sql("DELETE FROM jobs WHERE id=$1 AND employer_id=$2", [id, employer.id]);
  revalidatePath("/", "layout");
  redirect("/employer/dashboard?deleted=1");
}
