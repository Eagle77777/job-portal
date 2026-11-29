"use client";

import { startTransition, useActionState, useState } from "react";
import Link from "next/link";
import { applyToJob, type ApplyState } from "@/app/actions/applications";
import { FormError } from "@/components/submit-button";
import { RESUME_MAX_BYTES } from "@/lib/constants";
import { formatBytes } from "@/lib/format";

export function ApplyForm({ jobId }: { jobId: number }) {
  const [state, action, pending] = useActionState<ApplyState, FormData>(applyToJob, {});
  const [fileError, setFileError] = useState<string>();
  const [fileLabel, setFileLabel] = useState<string>();
  const v = state.values ?? {};

  if (state.success) {
    return (
      <div className="mt-5 rounded-lg bg-leaf-soft p-5" role="status">
        <p className="text-lg font-semibold text-leaf">Application sent</p>
        <p className="mt-2 text-ink-soft">
          Your reference number is{" "}
          <strong className="font-[family-name:var(--font-display)] text-xl text-ink">
            #{state.success.reference}
          </strong>
          . Keep it with the email you used ({state.success.email}) to check your application
          status later.
        </p>
        <Link
          href={`/track?email=${encodeURIComponent(state.success.email)}&reference=${state.success.reference}`}
          className="btn-primary mt-4 w-full"
        >
          Track this application
        </Link>
      </div>
    );
  }

  return (
    <form
      className="mt-5 space-y-4"
      onSubmit={(e) => {
        // Submit manually so a validation error does not clear the chosen resume file.
        e.preventDefault();
        if (fileError) return;
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <input type="hidden" name="job_id" value={jobId} />
      <div>
        <label htmlFor="full_name" className="label">
          Full name
        </label>
        <input id="full_name" name="full_name" required defaultValue={v.full_name} className="field" autoComplete="name" />
      </div>
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input id="email" name="email" type="email" required defaultValue={v.email} className="field" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="phone" className="label">
          Phone <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id="phone" name="phone" type="tel" defaultValue={v.phone} className="field" autoComplete="tel" placeholder="+91 98765 43210" />
      </div>
      <div>
        <label htmlFor="resume" className="label">
          Resume
        </label>
        <label
          htmlFor="resume"
          className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-line bg-paper px-4 py-5 text-center hover:border-ink"
        >
          <span className="font-semibold">{fileLabel ?? "Choose a file"}</span>
          <span className="text-[13px] text-muted">PDF, DOC or DOCX, up to 2 MB</span>
        </label>
        <input
          id="resume"
          name="resume"
          type="file"
          required
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) {
              setFileLabel(undefined);
              setFileError(undefined);
              return;
            }
            setFileLabel(`${f.name} (${formatBytes(f.size)})`);
            setFileError(
              f.size > RESUME_MAX_BYTES
                ? "This file is larger than 2 MB. Export a smaller PDF and choose it again."
                : undefined,
            );
          }}
        />
      </div>
      <div>
        <label htmlFor="cover_letter" className="label">
          Cover letter <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="cover_letter"
          name="cover_letter"
          rows={5}
          maxLength={4000}
          defaultValue={v.cover_letter}
          className="field"
          placeholder="A few lines on why you’re a good fit"
        />
      </div>
      <FormError message={fileError ?? state.error} />
      <button type="submit" disabled={pending} aria-busy={pending} className="btn-accent w-full text-base">
        {pending ? "Sending application…" : "Submit application"}
      </button>
    </form>
  );
}
