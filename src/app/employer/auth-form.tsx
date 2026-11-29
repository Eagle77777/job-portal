"use client";

import { useActionState } from "react";
import { loginEmployer, registerEmployer, type AuthState } from "@/app/actions/auth";
import { FormError, SubmitButton } from "@/components/submit-button";

export function LoginForm() {
  const [state, action] = useActionState<AuthState, FormData>(loginEmployer, {});
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="label">
          Work email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" defaultValue={state.values?.email} className="field" />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      <FormError message={state.error} />
      <SubmitButton pendingText="Signing in…" className="btn-primary w-full">
        Sign in
      </SubmitButton>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState<AuthState, FormData>(registerEmployer, {});
  const v = state.values ?? {};
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="company_name" className="label">
          Company name
        </label>
        <input id="company_name" name="company_name" required defaultValue={v.company_name} className="field" autoComplete="organization" />
      </div>
      <div>
        <label htmlFor="email" className="label">
          Work email
        </label>
        <input id="email" name="email" type="email" required defaultValue={v.email} className="field" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input id="password" name="password" type="password" required minLength={8} className="field" autoComplete="new-password" />
        <p className="hint">At least 8 characters.</p>
      </div>
      <div>
        <label htmlFor="website" className="label">
          Website <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id="website" name="website" defaultValue={v.website} className="field" placeholder="yourcompany.com" />
      </div>
      <div>
        <label htmlFor="about" className="label">
          About the company <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea id="about" name="about" rows={3} defaultValue={v.about} className="field" placeholder="Shown to applicants on your job pages" />
      </div>
      <FormError message={state.error} />
      <SubmitButton pendingText="Creating account…" className="btn-primary w-full">
        Create employer account
      </SubmitButton>
    </form>
  );
}
