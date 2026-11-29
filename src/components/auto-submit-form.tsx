"use client";

import { useRef } from "react";

/** A GET form that re-submits when a select or checkbox changes, so filters apply immediately. */
export function AutoSubmitForm({
  children,
  className,
  action,
}: {
  children: React.ReactNode;
  className?: string;
  action: string;
}) {
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={ref}
      action={action}
      className={className}
      onChange={(e) => {
        const t = e.target as HTMLElement;
        if (t.tagName === "SELECT" || (t as HTMLInputElement).type === "radio") {
          ref.current?.requestSubmit();
        }
      }}
    >
      {children}
    </form>
  );
}
