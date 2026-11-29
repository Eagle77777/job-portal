import Link from "next/link";
import type { Job } from "@/lib/jobs";
import { formatSalary, isRecent, timeAgo } from "@/lib/format";

/** One job in a list. The salary is set large on the right so ranges can be compared at a glance. */
export function JobRow({ job }: { job: Job }) {
  const salary = formatSalary(job.salary_min, job.salary_max);
  const isNew = isRecent(job.created_at);
  return (
    <li className="relative border-b border-line last:border-b-0">
      <Link
        href={`/jobs/${job.id}`}
        className="group grid gap-3 px-5 py-5 hover:bg-paper/70 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6"
      >
        {isNew && (
          <span className="absolute left-0 top-5 bottom-5 w-1 rounded-r bg-marigold" aria-hidden="true" />
        )}
        <div className="min-w-0">
          <p className="text-sm text-muted">
            {job.company_name}
            {isNew && <span className="ml-2 font-medium text-ink">New</span>}
          </p>
          <h3 className="mt-0.5 text-xl font-semibold group-hover:underline underline-offset-4 decoration-2 decoration-marigold">
            {job.title}
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="tag">{job.location}</span>
            {job.work_mode !== job.location && <span className="tag">{job.work_mode}</span>}
            <span className="tag">{job.job_type}</span>
            <span className="tag">{job.experience_level}</span>
          </div>
        </div>
        <div className="flex items-baseline justify-between gap-4 sm:block sm:text-right">
          <p className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
            {salary ?? <span className="text-base font-medium text-muted">Salary not listed</span>}
          </p>
          <p className="text-sm text-muted sm:mt-1">Posted {timeAgo(job.created_at)}</p>
        </div>
      </Link>
    </li>
  );
}
