import type { Metadata } from "next";
import Link from "next/link";
import { requireEmployer } from "@/lib/session";
import { getEmployerJobs } from "@/lib/jobs";
import { formatSalary, timeAgo } from "@/lib/format";
import { setJobOpen } from "@/app/actions/jobs";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Employer dashboard" };

type SP = Record<string, string | string[] | undefined>;

export default async function Dashboard({ searchParams }: { searchParams: Promise<SP> }) {
  const employer = await requireEmployer();
  const sp = await searchParams;
  const jobs = await getEmployerJobs(employer.id);
  const openJobs = jobs.filter((j) => j.is_open).length;
  const totalApps = jobs.reduce((n, j) => n + j.application_count, 0);
  const newApps = jobs.reduce((n, j) => n + j.new_count, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted">{employer.company_name}</p>
          <h1 className="text-4xl font-extrabold">Your vacancies</h1>
        </div>
        <Link href="/employer/jobs/new" className="btn-accent">
          Post a job
        </Link>
      </div>

      {sp.saved && (
        <p role="status" className="mt-6 rounded-md bg-leaf-soft px-4 py-3 text-leaf">
          Job saved and published.{" "}
          <Link href={`/jobs/${sp.saved}`} className="font-semibold underline underline-offset-4">
            View the public listing
          </Link>
        </p>
      )}
      {sp.deleted && (
        <p role="status" className="mt-6 rounded-md bg-paper px-4 py-3 text-ink-soft border border-line">
          Job deleted, along with its applications.
        </p>
      )}

      <dl className="mt-8 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-white">
        {[
          ["Open jobs", openJobs],
          ["Applications", totalApps],
          ["Awaiting review", newApps],
        ].map(([label, n]) => (
          <div key={label} className="px-5 py-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-[family-name:var(--font-display)] text-3xl font-bold">{n}</dd>
          </div>
        ))}
      </dl>

      {jobs.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-white p-10 text-center">
          <p className="text-lg font-semibold">You haven’t posted any jobs yet.</p>
          <p className="mt-1 text-muted">Post your first vacancy and it will appear in search right away.</p>
          <Link href="/employer/jobs/new" className="btn-primary mt-4">
            Post a job
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[760px] text-left">
            <thead className="border-b border-line text-sm text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Job</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Applications</th>
                <th className="px-5 py-3 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id} className="border-b border-line last:border-b-0 align-top">
                  <td className="px-5 py-4">
                    <Link href={`/jobs/${job.id}`} className="font-semibold hover:underline underline-offset-4">
                      {job.title}
                    </Link>
                    <p className="text-sm text-muted">
                      {job.location}, {job.work_mode}, {job.job_type}
                      {formatSalary(job.salary_min, job.salary_max) && `, ${formatSalary(job.salary_min, job.salary_max)}`}
                    </p>
                    <p className="text-sm text-muted">Posted {timeAgo(job.created_at)}</p>
                  </td>
                  <td className="px-5 py-4">
                    {job.is_open ? (
                      <span className="inline-flex rounded-full bg-leaf-soft px-3 py-1 text-sm font-semibold text-leaf">Open</span>
                    ) : (
                      <span className="inline-flex rounded-full bg-paper px-3 py-1 text-sm font-semibold text-muted border border-line">Closed</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <Link href={`/employer/jobs/${job.id}/applications`} className="font-semibold underline underline-offset-4">
                      {job.application_count} {job.application_count === 1 ? "application" : "applications"}
                    </Link>
                    {job.new_count > 0 && <p className="text-sm text-ink-soft">{job.new_count} to review</p>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link href={`/employer/jobs/${job.id}/edit`} className="btn-ghost py-1.5! text-sm!">
                        Edit
                      </Link>
                      <form action={setJobOpen}>
                        <input type="hidden" name="id" value={job.id} />
                        <input type="hidden" name="open" value={job.is_open ? "false" : "true"} />
                        <SubmitButton pendingText="Saving…" className="btn-ghost py-1.5! text-sm!">
                          {job.is_open ? "Close job" : "Reopen job"}
                        </SubmitButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
