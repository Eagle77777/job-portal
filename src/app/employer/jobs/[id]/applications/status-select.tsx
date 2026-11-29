"use client";

import { useRef, useTransition } from "react";
import { updateApplicationStatus } from "@/app/actions/applications";
import { APPLICATION_STATUSES } from "@/lib/constants";

/** Changing the select saves the new status immediately. */
export function StatusSelect({ id, status }: { id: number; status: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  return (
    <form ref={ref} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`status-${id}`} className="sr-only">
        Application status
      </label>
      <select
        id={`status-${id}`}
        name="status"
        defaultValue={status}
        disabled={pending}
        className="field w-auto py-1.5 text-sm"
        onChange={() => {
          const fd = new FormData(ref.current!);
          start(() => updateApplicationStatus(fd));
        }}
      >
        {APPLICATION_STATUSES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <span className="w-14 text-sm text-muted" aria-live="polite">
        {pending ? "Saving…" : ""}
      </span>
    </form>
  );
}
