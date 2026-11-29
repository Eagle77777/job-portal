"use client";

import { useActionState } from "react";
import { trackApplications, type TrackState } from "@/app/actions/applications";
import { FormError, SubmitButton } from "@/components/submit-button";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/format";

export function TrackForm({ email, reference }: { email: string; reference: string }) {
  const [state, action] = useActionState<TrackState, FormData>(trackApplications, {});
  return (
    <>
      <form action={action} className="mt-8 grid gap-4 rounded-xl border border-line bg-white p-6 sm:grid-cols-[1fr_180px]">
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input id="email" name="email" type="email" required defaultValue={email} className="field" />
        </div>
        <div>
          <label htmlFor="reference" className="label">
            Reference number
          </label>
          <input id="reference" name="reference" required defaultValue={reference} className="field" placeholder="e.g. 12" inputMode="numeric" />
        </div>
        <div className="sm:col-span-2">
          <FormError message={state.error} />
          <SubmitButton pendingText="Checking…" className="btn-primary mt-1">
            Check status
          </SubmitButton>
        </div>
      </form>

      {state.result && (
        <section className="mt-8" aria-live="polite">
          <h2 className="text-2xl font-bold">Your applications</h2>
          <ul className="mt-3 overflow-hidden rounded-xl border border-line bg-white">
            {state.result.map((r) => (
              <li key={r.reference} className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 last:border-b-0">
                <div>
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-sm text-muted">
                    {r.company_name}, applied {formatDate(r.applied)}, reference #{r.reference}
                  </p>
                </div>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
