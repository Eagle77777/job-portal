import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./globals.css";
import { getEmployer } from "@/lib/session";
import { usingEmbeddedDb } from "@/lib/db";
import { logoutEmployer } from "./actions/auth";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Shortlist — jobs from companies hiring now", template: "%s | Shortlist" },
  description:
    "Search and filter open roles, apply with your resume, and track your applications. Employers post and manage vacancies.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const employer = await getEmployer();
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
            <Link href="/" aria-label="Shortlist home" className="mr-auto">
              <Logo />
            </Link>
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px]">
              <Link href="/jobs" className="hover:underline underline-offset-4">
                Find jobs
              </Link>
              <Link href="/track" className="hover:underline underline-offset-4">
                Track an application
              </Link>
              {employer ? (
                <>
                  <Link href="/employer/dashboard" className="font-semibold hover:underline underline-offset-4">
                    {employer.company_name}
                  </Link>
                  <form action={logoutEmployer}>
                    <button className="text-muted hover:text-ink hover:underline underline-offset-4">
                      Sign out
                    </button>
                  </form>
                </>
              ) : (
                <Link href="/employer/login" className="btn-primary py-1.5! text-sm!">
                  For employers
                </Link>
              )}
            </nav>
          </div>
        </header>

        {usingEmbeddedDb && process.env.VERCEL && (
          <div className="bg-marigold-soft px-4 py-2 text-center text-sm text-ink">
            Demo storage is active: data resets when the server restarts. Connect a Postgres
            database (DATABASE_URL) to keep jobs and applications.
          </div>
        )}

        <main id="main" className="flex-1">
          {children}
        </main>

        <footer className="mt-16 border-t border-line bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-muted sm:px-6">
            <Logo small />
            <p>Job and application records are stored in Postgres. Resumes are visible only to the hiring employer.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
