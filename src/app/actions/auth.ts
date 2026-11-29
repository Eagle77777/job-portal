"use server";

import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";

export type AuthState = { error?: string; values?: Record<string, string> };

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function registerEmployer(_: AuthState, fd: FormData): Promise<AuthState> {
  const values = {
    company_name: str(fd, "company_name"),
    email: str(fd, "email").toLowerCase(),
    website: str(fd, "website"),
    about: str(fd, "about"),
  };
  const password = String(fd.get("password") ?? "");

  if (values.company_name.length < 2) return { error: "Enter your company name.", values };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    return { error: "Enter a valid work email address.", values };
  if (password.length < 8) return { error: "Use a password of at least 8 characters.", values };
  if (values.website && !/^https?:\/\//i.test(values.website))
    values.website = `https://${values.website}`;

  const existing = await sql("SELECT 1 FROM employers WHERE email = $1", [values.email]);
  if (existing.length) return { error: "An account with this email already exists. Sign in instead.", values };

  const [row] = await sql<{ id: number }>(
    `INSERT INTO employers (company_name, email, password_hash, website, about)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [
      values.company_name,
      values.email,
      await hashPassword(password),
      values.website || null,
      values.about || null,
    ],
  );
  await createSession(row.id);
  redirect("/employer/dashboard");
}

export async function loginEmployer(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const [row] = await sql<{ id: number; password_hash: string }>(
    "SELECT id, password_hash FROM employers WHERE email = $1",
    [email],
  );
  if (!row || !(await verifyPassword(password, row.password_hash))) {
    return { error: "That email and password don't match an employer account.", values: { email } };
  }
  await createSession(row.id);
  redirect("/employer/dashboard");
}

export async function logoutEmployer() {
  await destroySession();
  redirect("/");
}
