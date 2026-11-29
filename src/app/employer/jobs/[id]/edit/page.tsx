import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireEmployer } from "@/lib/session";
import { getJob } from "@/lib/jobs";
import { JobForm } from "../../job-form";
import { DeleteJob } from "./delete-job";

export const metadata: Metadata = { title: "Edit job" };

const toLpa = (n: number | null) => (n ? String(n / 100000) : "");

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const employer = await requireEmployer();
  const job = await getJob(Number((await params).id));
  if (!job || job.employer_id !== employer.id) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-4xl font-extrabold">Edit job</h1>
      <JobForm
        id={job.id}
        initial={{
          title: job.title,
          location: job.location,
          work_mode: job.work_mode,
          job_type: job.job_type,
          category: job.category,
          experience_level: job.experience_level,
          salary_min: toLpa(job.salary_min),
          salary_max: toLpa(job.salary_max),
          description: job.description,
          requirements: job.requirements ?? "",
        }}
      />
      <DeleteJob id={job.id} />
    </div>
  );
}
