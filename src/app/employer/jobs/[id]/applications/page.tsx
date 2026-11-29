import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireEmployer } from "@/lib/session";
import { getApplicationsForJob, getJob } from "@/lib/jobs";
import { formatBytes, formatDate } from "@/lib/format";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { StatusSelect } from "./status-select";

export const metadata: Metadata = { title: "Applications" };

type SP = Record<string, string | string[] | undefined>;

export default async function ApplicationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SP>;
}) {
  const employer = await requireEmployer();
  const job = await getJob(Number((await params).id));
  if (!job || job.employer_id !== employer.id) notFound();
  const sp = await searchParams;
  const filter = typeof sp.status === "string" ? sp.status : "";

  const all = await getApplicationsForJob(job.id);
  const apps = filter ? all.filter((a) => a.status === filter) : all;
  const counts = Object.fromEntries(
    APPLICATION_STATUSES.map((s) => [s, all.filter((a) => a.status === s).length]),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/employer/dashboard" className="text-sm text-muted hover:text-ink hover:underline underline-offset-4">
        Back to dashboard
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted">Applications for</p>
          <h1 className="text-4xl font-extrabold">{job.title}</h1>
        </div>
        <Link href={`/employer/jobs/${job.id}/edit`} className="btn-ghost">
          Edit job
        </Link>
      </div>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Filter by status">
        <Link
          href={`/employer/jobs/${job.id}/applications`}
          className={`tag ${!filter ? "border-ink! bg-ink! text-white!" : "hover:border-ink"}`}
        >
          All <span className="ml-1.5 opacity-70">{all.length}</span>
        </Link>
        {APPLICATION_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/employer/jobs/${job.id}/applications?status=${s}`}
            className={`tag ${filter === s ? "border-ink! bg-ink! text-white!" : "hover:border-ink"}`}
          >
            {s} <span className="ml-1.5 opacity-70">{counts[s]}</span>
          </Link>
        ))}
      </nav>

      {apps.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-line bg-white p-10 text-center">
          <p className="text-lg font-semibold">
            {all.length ? `No applications are marked ${filter}.` : "No applications yet."}
          </p>
          <p className="mt-1 text-muted">
            {all.length
              ? "Choose another status above."
              : "Share the job link with candidates; new applications appear here."}
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {apps.map((a) => (
            <li key={a.id} className="rounded-xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xl font-semibold">{a.full_name}</p>
                  <p className="text-ink-soft">
                    <a href={`mailto:${a.email}`} className="underline underline-offset-4">
                      {a.email}
                    </a>
                    {a.phone && <span>, {a.phone}</span>}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Applied {formatDate(a.created_at)}, reference #{a.id}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a href={`/api/resumes/${a.id}`} target="_blank" rel="noopener" className="btn-primary py-1.5! text-sm!">
                    Open resume
                  </a>
                  <StatusSelect id={a.id} status={a.status} />
                </div>
              </div>
              <p className="mt-2 text-sm text-muted">
                {a.resume_filename}, {formatBytes(a.resume_size)}
              </p>
              {a.cover_letter && (
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold">Read cover letter</summary>
                  <p className="mt-2 max-w-[70ch] whitespace-pre-line text-ink-soft">{a.cover_letter}</p>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
