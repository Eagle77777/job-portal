import type { Metadata } from "next";
import { requireEmployer } from "@/lib/session";
import { JobForm } from "../job-form";

export const metadata: Metadata = { title: "Post a job" };

export default async function NewJobPage() {
  await requireEmployer();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-4xl font-extrabold">Post a job</h1>
      <JobForm />
    </div>
  );
}
