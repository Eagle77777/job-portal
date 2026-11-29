"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveJob, type JobFormState } from "@/app/actions/jobs";
import { FormError, SubmitButton } from "@/components/submit-button";
import { CATEGORIES, EXPERIENCE_LEVELS, JOB_TYPES, WORK_MODES } from "@/lib/constants";

export type JobFormValues = Record<string, string>;

export function JobForm({ id, initial }: { id?: number; initial?: JobFormValues }) {
  const [state, action] = useActionState<JobFormState, FormData>(saveJob, {});
  const v = state.values ?? initial ?? {};

  const select = (name: string, label: string, options: readonly string[]) => (
    <div>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <select id={name} name={name} required defaultValue={v[name] ?? ""} key={v[name]} className="field">
        <option value="" disabled>
          Choose…
        </option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );

  return (
    <form action={action} className="space-y-6 rounded-xl border border-line bg-white p-6 sm:p-8">
      {id && <input type="hidden" name="id" value={id} />}
      <div>
        <label htmlFor="title" className="label">
          Job title
        </label>
        <input id="title" name="title" required defaultValue={v.title} className="field" placeholder="e.g. Frontend Engineer" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="location" className="label">
            Location
          </label>
          <input id="location" name="location" required defaultValue={v.location} className="field" placeholder="City, or Remote" />
        </div>
        {select("work_mode", "Work mode", WORK_MODES)}
        {select("job_type", "Job type", JOB_TYPES)}
        {select("category", "Category", CATEGORIES)}
        {select("experience_level", "Experience level", EXPERIENCE_LEVELS)}
      </div>

      <fieldset>
        <legend className="label">
          Annual salary in lakhs (LPA) <span className="font-normal text-muted">(optional)</span>
        </legend>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="salary_min" className="sr-only">
              Minimum salary in LPA
            </label>
            <input id="salary_min" name="salary_min" inputMode="decimal" defaultValue={v.salary_min} className="field" placeholder="Min, e.g. 8" />
          </div>
          <div>
            <label htmlFor="salary_max" className="sr-only">
              Maximum salary in LPA
            </label>
            <input id="salary_max" name="salary_max" inputMode="decimal" defaultValue={v.salary_max} className="field" placeholder="Max, e.g. 14" />
          </div>
        </div>
        <p className="hint">Listings with a salary get more applications. Leave blank to hide it.</p>
      </fieldset>

      <div>
        <label htmlFor="description" className="label">
          About the role
        </label>
        <textarea id="description" name="description" required rows={8} defaultValue={v.description} className="field" placeholder="What the person will do, who they’ll work with, and what success looks like" />
        <p className="hint">Leave a blank line between paragraphs.</p>
      </div>

      <div>
        <label htmlFor="requirements" className="label">
          Requirements <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea id="requirements" name="requirements" rows={5} defaultValue={v.requirements} className="field" placeholder={"One per line\nReact and TypeScript\n2+ years building web apps"} />
        <p className="hint">One requirement per line; each becomes a bullet point.</p>
      </div>

      <FormError message={state.error} />
      <div className="flex flex-wrap gap-3">
        <SubmitButton pendingText="Saving…" className="btn-accent">
          {id ? "Save changes" : "Publish job"}
        </SubmitButton>
        <Link href="/employer/dashboard" className="btn-ghost">
          Cancel
        </Link>
      </div>
    </form>
  );
}
