import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getJob } from "@/lib/jobs";
import { formatDate, formatSalary } from "@/lib/format";
import { ApplyForm } from "./apply-form";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await getJob(Number((await params).id));
  return { title: job ? `${job.title} at ${job.company_name}` : "Job not found" };
}

export default async function JobPage({ params }: Props) {
  const job = await getJob(Number((await params).id));
  if (!job) notFound();
  const salary = formatSalary(job.salary_min, job.salary_max);
  const requirements = (job.requirements ?? "")
    .split("\n")
    .map((r) => r.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/jobs" className="text-sm text-muted hover:text-ink hover:underline underline-offset-4">
        Back to all jobs
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
        <article className="rounded-xl border border-line bg-white p-6 sm:p-8">
          <p className="text-muted">{job.company_name}</p>
          <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">{job.title}</h1>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 sm:grid-cols-3">
            {[
              ["Salary", salary ?? "Not listed"],
              ["Location", job.location],
              ["Work mode", job.work_mode],
              ["Job type", job.job_type],
              ["Experience", job.experience_level],
              ["Category", job.category],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-8 text-2xl font-bold">About the role</h2>
          <div className="mt-3 max-w-[68ch] space-y-4 text-[17px] leading-relaxed text-ink-soft">
            {job.description.split(/\n{2,}/).map((p, i) => (
              <p key={i} className="whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>

          {requirements.length > 0 && (
            <>
              <h2 className="mt-8 text-2xl font-bold">What you’ll need</h2>
              <ul className="mt-3 max-w-[68ch] list-disc space-y-1.5 pl-5 text-[17px] text-ink-soft marker:text-marigold">
                {requirements.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </>
          )}

          {job.company_about && (
            <>
              <h2 className="mt-8 text-2xl font-bold">About {job.company_name}</h2>
              <p className="mt-3 max-w-[68ch] text-[17px] text-ink-soft">{job.company_about}</p>
              {job.company_website && (
                <a
                  href={job.company_website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block font-medium underline underline-offset-4"
                >
                  Visit company website
                </a>
              )}
            </>
          )}

          <p className="mt-8 text-sm text-muted">Posted {formatDate(job.created_at)}</p>
        </article>

        <aside className="rounded-xl border-2 border-ink bg-white p-6 lg:sticky lg:top-6">
          {job.is_open ? (
            <>
              <h2 className="text-2xl font-bold">Apply for this job</h2>
              <p className="mt-1 text-sm text-muted">
                {job.company_name} will see your details and resume.
              </p>
              <ApplyForm jobId={job.id} />
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold">Applications closed</h2>
              <p className="mt-2 text-ink-soft">
                {job.company_name} is no longer accepting applications for this role.
              </p>
              <Link href="/jobs" className="btn-primary mt-4 w-full">
                Browse open jobs
              </Link>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
