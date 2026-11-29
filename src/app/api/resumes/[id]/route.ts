import { sql } from "@/lib/db";
import { getEmployer } from "@/lib/session";

/** Download an applicant's resume. Only the employer who owns the job can access it. */
export async function GET(_req: Request, ctx: RouteContext<"/api/resumes/[id]">) {
  const employer = await getEmployer();
  if (!employer) return new Response("Sign in as an employer to download resumes.", { status: 401 });

  const { id } = await ctx.params;
  const [row] = await sql<{ resume_filename: string; resume_mime: string; resume_data: string }>(
    `SELECT a.resume_filename, a.resume_mime, a.resume_data
     FROM applications a JOIN jobs j ON j.id = a.job_id
     WHERE a.id = $1 AND j.employer_id = $2`,
    [Number(id), employer.id],
  );
  if (!row) return new Response("Resume not found.", { status: 404 });

  const body = Buffer.from(row.resume_data, "base64");
  const safeName = row.resume_filename.replace(/[^\w.\- ]+/g, "_");
  return new Response(body, {
    headers: {
      "Content-Type": row.resume_mime,
      "Content-Length": String(body.length),
      "Content-Disposition": `inline; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
