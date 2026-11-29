import type { Metadata } from "next";
import Link from "next/link";
import { searchJobs, type JobFilters } from "@/lib/jobs";
import { CATEGORIES, EXPERIENCE_LEVELS, JOB_TYPES, WORK_MODES } from "@/lib/constants";
import { JobRow } from "@/components/job-row";
import { AutoSubmitForm } from "@/components/auto-submit-form";

export const metadata: Metadata = { title: "Find jobs" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || "";

const SALARY_STEPS = [3, 6, 10, 15, 25];

export default async function JobsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const filters: JobFilters = {
    q: one(sp.q),
    location: one(sp.location),
    type: one(sp.type),
    mode: one(sp.mode),
    category: one(sp.category),
    experience: one(sp.experience),
    minSalary: Number(one(sp.salary)) * 100000 || undefined,
    sort: one(sp.sort) === "salary" ? "salary" : "newest",
    page: Number(one(sp.page)) || 1,
  };
  const { jobs, total, page, pages } = await searchJobs(filters);

  const current = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    const val = one(v);
    if (val && k !== "page") current.set(k, val);
  }
  const pageHref = (p: number) => {
    const qs = new URLSearchParams(current);
    if (p > 1) qs.set("page", String(p));
    return `/jobs${qs.size ? `?${qs}` : ""}`;
  };
  const activeFilters = [...current.keys()].filter((k) => k !== "sort").length;

  const select = (name: string, label: string, options: readonly string[], value?: string) => (
    <div>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <select id={name} name={name} defaultValue={value ?? ""} className="field">
        <option value="">Any</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-extrabold">Find jobs</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside>
          <details className="group rounded-xl border border-line bg-white lg:open:block" open>
            <summary className="flex cursor-pointer items-center justify-between px-5 py-4 font-semibold lg:hidden">
              Filters{activeFilters ? ` (${activeFilters})` : ""}
              <span className="text-muted group-open:rotate-180">▾</span>
            </summary>
            <AutoSubmitForm action="/jobs" className="space-y-4 px-5 pb-5 lg:pt-5">
              <div>
                <label htmlFor="q" className="label">
                  Keywords
                </label>
                <input id="q" name="q" defaultValue={filters.q} className="field" placeholder="Title, company, skill" />
              </div>
              <div>
                <label htmlFor="location" className="label">
                  Location
                </label>
                <input
                  id="location"
                  name="location"
                  defaultValue={filters.location}
                  className="field"
                  placeholder="City or “Remote”"
                />
              </div>
              {select("category", "Category", CATEGORIES, filters.category)}
              {select("type", "Job type", JOB_TYPES, filters.type)}
              {select("mode", "Work mode", WORK_MODES, filters.mode)}
              {select("experience", "Experience", EXPERIENCE_LEVELS, filters.experience)}
              <div>
                <label htmlFor="salary" className="label">
                  Minimum salary
                </label>
                <select id="salary" name="salary" defaultValue={one(sp.salary)} className="field">
                  <option value="">Any</option>
                  {SALARY_STEPS.map((s) => (
                    <option key={s} value={s}>
                      ₹{s} LPA or more
                    </option>
                  ))}
                </select>
              </div>
              <input type="hidden" name="sort" value={filters.sort} />
              <div className="flex gap-2 pt-1">
                <button className="btn-primary flex-1">Apply filters</button>
                {activeFilters > 0 && (
                  <Link href="/jobs" className="btn-ghost">
                    Clear
                  </Link>
                )}
              </div>
            </AutoSubmitForm>
          </details>
        </aside>

        <section aria-labelledby="results-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-heading" className="font-[family-name:var(--font-sans)] text-base font-medium tracking-normal text-ink-soft">
              {total} {total === 1 ? "job" : "jobs"} found
            </h2>
            <nav className="flex items-center gap-1 text-sm" aria-label="Sort results">
              <span className="mr-1 text-muted">Sort:</span>
              {(["newest", "salary"] as const).map((s) => {
                const qs = new URLSearchParams(current);
                qs.set("sort", s);
                const active = filters.sort === s;
                return (
                  <Link
                    key={s}
                    href={`/jobs?${qs}`}
                    aria-current={active ? "true" : undefined}
                    className={`rounded-md px-2.5 py-1 ${active ? "bg-ink text-white" : "hover:bg-white"}`}
                  >
                    {s === "newest" ? "Newest" : "Highest salary"}
                  </Link>
                );
              })}
            </nav>
          </div>

          {jobs.length ? (
            <ul className="overflow-hidden rounded-xl border border-line bg-white">
              {jobs.map((job) => (
                <JobRow key={job.id} job={job} />
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-white p-10 text-center">
              <p className="text-lg font-semibold">No jobs match these filters.</p>
              <p className="mt-1 text-muted">Remove a filter or try a broader keyword.</p>
              <Link href="/jobs" className="btn-ghost mt-4">
                Clear all filters
              </Link>
            </div>
          )}

          {pages > 1 && (
            <nav className="mt-6 flex items-center justify-between" aria-label="Pagination">
              {page > 1 ? (
                <Link href={pageHref(page - 1)} className="btn-ghost">
                  Previous page
                </Link>
              ) : (
                <span />
              )}
              <span className="text-sm text-muted">
                Page {page} of {pages}
              </span>
              {page < pages ? (
                <Link href={pageHref(page + 1)} className="btn-ghost">
                  Next page
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
