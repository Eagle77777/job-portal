import Link from "next/link";
import { searchJobs, getPortalStats } from "@/lib/jobs";
import { sql } from "@/lib/db";
import { JobRow } from "@/components/job-row";

export default async function Home() {
  const [stats, latest, categories] = await Promise.all([
    getPortalStats(),
    searchJobs({ page: 1 }),
    sql<{ category: string; n: number }>(
      `SELECT category, COUNT(*)::int AS n FROM jobs WHERE is_open = TRUE
       GROUP BY category ORDER BY n DESC, category LIMIT 8`,
    ),
  ]);

  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pt-20">
          <h1 className="max-w-4xl text-5xl font-extrabold sm:text-7xl">
            {stats.jobs} open {stats.jobs === 1 ? "role" : "roles"}.
            <br />
            <span className="text-muted">
              {stats.companies} {stats.companies === 1 ? "company" : "companies"}, {stats.cities}{" "}
              {stats.cities === 1 ? "location" : "locations"}.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink-soft">
            Search by role, company or skill. Apply with your resume in one step, then track where
            your application stands.
          </p>

          <form
            action="/jobs"
            className="mt-8 grid max-w-4xl gap-2 rounded-xl border-2 border-ink bg-white p-2 shadow-[6px_6px_0_0_#14213D] sm:grid-cols-[1.4fr_1fr_auto]"
          >
            <label className="sr-only" htmlFor="q">
              Role, company or skill
            </label>
            <input
              id="q"
              name="q"
              className="field border-0 text-base focus:ring-0"
              placeholder="Role, company or skill"
            />
            <label className="sr-only" htmlFor="location">
              Location
            </label>
            <input
              id="location"
              name="location"
              className="field border-0 text-base focus:ring-0 sm:border-l sm:rounded-none"
              placeholder="City or “Remote”"
            />
            <button className="btn-accent px-6 text-base">Search jobs</button>
          </form>

          {categories.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm text-muted">Browse:</span>
              {categories.map((c) => (
                <Link
                  key={c.category}
                  href={`/jobs?category=${encodeURIComponent(c.category)}`}
                  className="tag hover:border-ink"
                >
                  {c.category}
                  <span className="ml-1.5 text-muted">{c.n}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-bold">Latest openings</h2>
          <Link href="/jobs" className="font-medium underline underline-offset-4">
            See all {latest.total} jobs
          </Link>
        </div>
        {latest.jobs.length ? (
          <ul className="overflow-hidden rounded-xl border border-line bg-white">
            {latest.jobs.slice(0, 6).map((job) => (
              <JobRow key={job.id} job={job} />
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-line bg-white p-8 text-muted">
            No jobs are open yet. Employers can post the first one from the employer dashboard.
          </p>
        )}
      </section>

      <section className="mx-auto mt-14 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-6 rounded-xl bg-ink p-8 text-white sm:grid-cols-[1fr_auto] sm:items-center sm:p-10">
          <div>
            <h2 className="text-3xl font-bold">Hiring? Post a vacancy in a few minutes.</h2>
            <p className="mt-2 max-w-xl text-white/75">
              Create an employer account, publish roles, and review every application and resume
              from one dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/employer/register" className="btn-accent">
              Create employer account
            </Link>
            <Link href="/employer/login" className="btn border border-white/30 text-white hover:bg-white/10">
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
