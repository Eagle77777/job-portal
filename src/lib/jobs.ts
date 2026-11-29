import "server-only";
import { sql } from "./db";
import { PAGE_SIZE } from "./constants";

export type Job = {
  id: number;
  employer_id: number;
  company_name: string;
  company_website: string | null;
  company_about: string | null;
  title: string;
  location: string;
  work_mode: string;
  job_type: string;
  category: string;
  experience_level: string;
  salary_min: number | null;
  salary_max: number | null;
  description: string;
  requirements: string | null;
  is_open: boolean;
  created_at: Date | string;
  updated_at: Date | string;
};

export type JobFilters = {
  q?: string;
  location?: string;
  type?: string;
  mode?: string;
  category?: string;
  experience?: string;
  minSalary?: number;
  sort?: "newest" | "salary";
  page?: number;
};

const JOB_COLUMNS = `
  j.id, j.employer_id, e.company_name, e.website AS company_website, e.about AS company_about,
  j.title, j.location, j.work_mode, j.job_type, j.category, j.experience_level,
  j.salary_min, j.salary_max, j.description, j.requirements, j.is_open,
  j.created_at, j.updated_at`;

/** Open jobs matching the filters, newest first by default, one page at a time. */
export async function searchJobs(f: JobFilters) {
  const where: string[] = ["j.is_open = TRUE"];
  const params: unknown[] = [];
  const add = (clause: (n: string) => string, value: unknown) => {
    params.push(value);
    where.push(clause(`$${params.length}`));
  };

  if (f.q) {
    add(
      (p) =>
        `(j.title ILIKE ${p} OR e.company_name ILIKE ${p} OR j.description ILIKE ${p} OR j.category ILIKE ${p})`,
      `%${f.q}%`,
    );
  }
  if (f.location) add((p) => `j.location ILIKE ${p}`, `%${f.location}%`);
  if (f.type) add((p) => `j.job_type = ${p}`, f.type);
  if (f.mode) add((p) => `j.work_mode = ${p}`, f.mode);
  if (f.category) add((p) => `j.category = ${p}`, f.category);
  if (f.experience) add((p) => `j.experience_level = ${p}`, f.experience);
  if (f.minSalary) add((p) => `COALESCE(j.salary_max, j.salary_min) >= ${p}`, f.minSalary);

  const whereSql = where.join(" AND ");
  const order =
    f.sort === "salary"
      ? "COALESCE(j.salary_max, j.salary_min, 0) DESC, j.created_at DESC"
      : "j.created_at DESC";
  const page = Math.max(1, f.page ?? 1);

  const [{ total }] = await sql<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM jobs j JOIN employers e ON e.id = j.employer_id WHERE ${whereSql}`,
    params,
  );
  const jobs = await sql<Job>(
    `SELECT ${JOB_COLUMNS} FROM jobs j JOIN employers e ON e.id = j.employer_id
     WHERE ${whereSql} ORDER BY ${order}
     LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    params,
  );
  return { jobs, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getJob(id: number): Promise<Job | null> {
  if (!Number.isInteger(id)) return null;
  const [job] = await sql<Job>(
    `SELECT ${JOB_COLUMNS} FROM jobs j JOIN employers e ON e.id = j.employer_id WHERE j.id = $1`,
    [id],
  );
  return job ?? null;
}

export async function getPortalStats() {
  const [row] = await sql<{ jobs: number; companies: number; cities: number }>(
    `SELECT COUNT(*)::int AS jobs,
            COUNT(DISTINCT employer_id)::int AS companies,
            COUNT(DISTINCT location)::int AS cities
     FROM jobs WHERE is_open = TRUE`,
  );
  return row;
}

export type EmployerJob = Job & { application_count: number; new_count: number };

export async function getEmployerJobs(employerId: number) {
  return sql<EmployerJob>(
    `SELECT ${JOB_COLUMNS},
       (SELECT COUNT(*)::int FROM applications a WHERE a.job_id = j.id) AS application_count,
       (SELECT COUNT(*)::int FROM applications a WHERE a.job_id = j.id AND a.status = 'Submitted') AS new_count
     FROM jobs j JOIN employers e ON e.id = j.employer_id
     WHERE j.employer_id = $1
     ORDER BY j.is_open DESC, j.created_at DESC`,
    [employerId],
  );
}

export type ApplicationSummary = {
  id: number;
  job_id: number;
  full_name: string;
  email: string;
  phone: string | null;
  cover_letter: string | null;
  resume_filename: string;
  resume_size: number;
  status: string;
  created_at: Date | string;
};

export async function getApplicationsForJob(jobId: number) {
  return sql<ApplicationSummary>(
    `SELECT id, job_id, full_name, email, phone, cover_letter, resume_filename, resume_size,
            status, created_at
     FROM applications WHERE job_id = $1 ORDER BY created_at DESC`,
    [jobId],
  );
}
