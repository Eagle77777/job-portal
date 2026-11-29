import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-5xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-lg text-ink-soft">
        This job may have been removed by the employer, or the link is wrong.
      </p>
      <Link href="/jobs" className="btn-primary mt-6">
        Browse open jobs
      </Link>
    </div>
  );
}
