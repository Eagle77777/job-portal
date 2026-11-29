"use client";

import { useState } from "react";
import { deleteJob } from "@/app/actions/jobs";
import { SubmitButton } from "@/components/submit-button";

/** Two-step delete: the first click reveals a confirmation in place. */
export function DeleteJob({ id }: { id: number }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <section className="mt-8 rounded-xl border border-rose/30 bg-white p-6">
      <h2 className="text-xl font-bold">Delete this job</h2>
      <p className="mt-1 text-ink-soft">
        Deleting removes the listing and all of its applications and resumes. To stop new
        applications but keep the records, close the job from your dashboard instead.
      </p>
      {confirming ? (
        <form action={deleteJob} className="mt-4 flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={id} />
          <span className="font-semibold">Delete permanently?</span>
          <SubmitButton pendingText="Deleting…" className="btn bg-rose text-white hover:bg-rose/90">
            Yes, delete job
          </SubmitButton>
          <button type="button" className="btn-ghost" onClick={() => setConfirming(false)}>
            Keep job
          </button>
        </form>
      ) : (
        <button type="button" className="btn-danger mt-4" onClick={() => setConfirming(true)}>
          Delete job
        </button>
      )}
    </section>
  );
}
