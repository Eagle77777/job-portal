import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getEmployer } from "@/lib/session";
import { RegisterForm } from "../auth-form";

export const metadata: Metadata = { title: "Create employer account" };

export default async function RegisterPage() {
  if (await getEmployer()) redirect("/employer/dashboard");
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-4xl font-extrabold">Create an employer account</h1>
      <p className="mt-2 text-ink-soft">Post vacancies and review applications in one place.</p>
      <div className="mt-8 rounded-xl border border-line bg-white p-6">
        <RegisterForm />
      </div>
      <p className="mt-5 text-center text-ink-soft">
        Already have an account?{" "}
        <Link href="/employer/login" className="font-semibold underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
