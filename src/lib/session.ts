import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { sql } from "./db";

const COOKIE = "jp_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secretKey() {
  // Prefer SESSION_SECRET. Without it, derive a stable secret from the database URL so a
  // deployment works out of the box; locally a fixed development secret is used.
  const source =
    process.env.SESSION_SECRET ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    "job-portal-local-development-secret";
  return createHash("sha256").update(`job-portal:${source}`).digest();
}

export type Employer = {
  id: number;
  company_name: string;
  email: string;
  website: string | null;
  about: string | null;
};

export async function createSession(employerId: number) {
  const token = await new SignJWT({ sub: String(employerId) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in employer, or null. */
export async function getEmployer(): Promise<Employer | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    const id = Number(payload.sub);
    if (!Number.isInteger(id)) return null;
    const [employer] = await sql<Employer>(
      "SELECT id, company_name, email, website, about FROM employers WHERE id = $1",
      [id],
    );
    return employer ?? null;
  } catch {
    return null;
  }
}

/** The signed-in employer; redirects to the sign-in page when there is none. */
export async function requireEmployer(): Promise<Employer> {
  const employer = await getEmployer();
  if (!employer) redirect("/employer/login");
  return employer;
}
