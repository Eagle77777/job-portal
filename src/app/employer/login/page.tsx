import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getEmployer } from "@/lib/session";
import { LoginForm } from "../auth-form";

export const metadata: Metadata = { title: "Employer sign in" };

export default async function LoginPage() {
  if (await getEmployer()) redirect("/employer/dashboard");
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-4xl font-extrabold">Employer sign in</h1>
      <p className="mt-2 text-ink-soft">Manage your vacancies and review applications.</p>
      <div className="mt-8 rounded-xl border border-line bg-white p-6">
        <LoginForm />
      </div>
      <p className="mt-5 text-center text-ink-soft">
        New to Shortlist?{" "}
        <Link href="/employer/register" className="font-semibold underline underline-offset-4">
          Create an employer account
        </Link>
      </p>
      <div className="mt-8 rounded-lg border border-dashed border-line p-4 text-sm text-ink-soft">
        <p className="font-semibold text-ink">Trying it out?</p>
        <p className="mt-1">
          Sign in with the demo account <strong>demo@kestrel.example</strong>, password{" "}
          <strong>demo1234</strong>.
        </p>
      </div>
    </div>
  );
}
