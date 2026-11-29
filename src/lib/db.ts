import "server-only";
import { mkdirSync } from "node:fs";
import { Pool } from "pg";
import { hashPassword } from "./password";
import { SEED_EMPLOYERS, SEED_JOBS } from "./seed-data";

/**
 * Database access.
 *
 * - In production set DATABASE_URL (or POSTGRES_URL) to any Postgres database
 *   (Neon, Supabase, Vercel Postgres...). Vercel's Neon integration sets it for you.
 * - With no URL set, the app falls back to PGlite, an embedded Postgres, so it runs
 *   with zero setup. On Vercel that fallback lives in /tmp and is reset whenever the
 *   server restarts, so use a real database for anything you want to keep.
 */

type Row = Record<string, unknown>;
type QueryFn = <T = Row>(text: string, params?: unknown[]) => Promise<T[]>;

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

export const usingEmbeddedDb = !connectionString;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS employers (
  id            SERIAL PRIMARY KEY,
  company_name  TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  website       TEXT,
  about         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS jobs (
  id               SERIAL PRIMARY KEY,
  employer_id      INTEGER NOT NULL REFERENCES employers(id) ON DELETE CASCADE,
  title            TEXT NOT NULL,
  location         TEXT NOT NULL,
  work_mode        TEXT NOT NULL,
  job_type         TEXT NOT NULL,
  category         TEXT NOT NULL,
  experience_level TEXT NOT NULL,
  salary_min       INTEGER,
  salary_max       INTEGER,
  description      TEXT NOT NULL,
  requirements     TEXT,
  is_open          BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS jobs_employer_idx ON jobs(employer_id);
CREATE INDEX IF NOT EXISTS jobs_created_idx ON jobs(created_at DESC);

CREATE TABLE IF NOT EXISTS applications (
  id              SERIAL PRIMARY KEY,
  job_id          INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  full_name       TEXT NOT NULL,
  email           TEXT NOT NULL,
  phone           TEXT,
  cover_letter    TEXT,
  resume_filename TEXT NOT NULL,
  resume_mime     TEXT NOT NULL,
  resume_size     INTEGER NOT NULL,
  resume_data     TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'Submitted',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (job_id, email)
);
CREATE INDEX IF NOT EXISTS applications_job_idx ON applications(job_id);
`;

type DbState = { query: QueryFn; ready: Promise<void> };

const globalForDb = globalThis as unknown as { __jobPortalDb?: DbState };

function createPgQuery(): QueryFn {
  const pool = new Pool({
    connectionString,
    max: 5,
    ssl: /localhost|127\.0\.0\.1/.test(connectionString ?? "")
      ? undefined
      : { rejectUnauthorized: false },
  });
  return async <T,>(text: string, params: unknown[] = []) => {
    const res = await pool.query(text, params);
    return res.rows as T[];
  };
}

function createPgliteQuery(): QueryFn {
  // Loaded lazily so production deployments with a real database never touch PGlite.
  const dataDir = process.env.VERCEL ? "/tmp/job-portal-db" : "./.data/pglite";
  const dbPromise = import("@electric-sql/pglite").then(
    async ({ PGlite }) => {
      mkdirSync(dataDir, { recursive: true });
      const db = new PGlite(dataDir);
      await db.waitReady;
      return db;
    },
  );
  return async <T,>(text: string, params: unknown[] = []) => {
    const db = await dbPromise;
    const res = await db.query<T>(text, params);
    return res.rows;
  };
}

async function init(query: QueryFn) {
  // Statements are run one at a time because parameterless multi-statement strings
  // behave differently across drivers.
  for (const stmt of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) {
    await query(stmt);
  }
  const [{ count }] = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM employers",
  );
  if (Number(count) > 0) return;

  // Seed a few employers and jobs so the portal is not empty on first visit.
  const ids: number[] = [];
  for (const e of SEED_EMPLOYERS) {
    const [row] = await query<{ id: number }>(
      `INSERT INTO employers (company_name, email, password_hash, website, about)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
       RETURNING id`,
      [e.company_name, e.email, await hashPassword(e.password), e.website, e.about],
    );
    ids.push(row.id);
  }
  for (const j of SEED_JOBS) {
    await query(
      `INSERT INTO jobs (employer_id, title, location, work_mode, job_type, category,
         experience_level, salary_min, salary_max, description, requirements, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, now() - ($12 || ' hours')::interval)`,
      [
        ids[j.employer],
        j.title,
        j.location,
        j.work_mode,
        j.job_type,
        j.category,
        j.experience_level,
        j.salary_min,
        j.salary_max,
        j.description,
        j.requirements,
        String(j.hours_ago),
      ],
    );
  }
}

function getDb(): DbState {
  if (!globalForDb.__jobPortalDb) {
    const query = connectionString ? createPgQuery() : createPgliteQuery();
    const ready = init(query);
    globalForDb.__jobPortalDb = { query, ready };
    // If initialisation fails, forget the state so the next request retries.
    ready.catch(() => {
      globalForDb.__jobPortalDb = undefined;
    });
  }
  return globalForDb.__jobPortalDb;
}

/** Run a parameterised SQL query and return its rows. */
export async function sql<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const db = getDb();
  await db.ready;
  return db.query<T>(text, params);
}
