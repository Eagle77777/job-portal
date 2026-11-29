# Shortlist — Job Portal

A job portal built with **Next.js (App Router)**, **Tailwind CSS** and **PostgreSQL**.

- **Employers** create an account, post vacancies, edit them, close or reopen them, delete them,
  and review applications: open each applicant's resume and move them through
  Submitted → Reviewed → Shortlisted → Interview → Offered / Rejected.
- **Applicants** search jobs by keyword and location, filter by category, job type, work mode,
  experience and minimum salary, sort by newest or highest salary, and apply with a resume
  upload (PDF, DOC or DOCX, up to 2 MB). After applying they get a reference number to track
  their application status.
- **Database:** employers, jobs and applications (including the resume file) are stored in
  Postgres.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, Server Actions) |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL via `pg` (Neon on Vercel); PGlite embedded Postgres as a zero-config fallback |
| Auth | Employer accounts, scrypt password hashing, signed JWT session cookie (`jose`) |
| Files | Resumes validated server-side and stored in the `applications` table |

## Project structure

```
src/
  app/
    page.tsx                       Home: search box, categories, latest jobs
    jobs/page.tsx                  Search + filters + pagination
    jobs/[id]/page.tsx             Job details + application form (resume upload)
    track/                         Applicant status tracking
    employer/login, register       Employer auth
    employer/dashboard             Vacancies with application counts, close/reopen
    employer/jobs/new, [id]/edit   Post / edit / delete a job
    employer/jobs/[id]/applications  Review applicants, open resumes, set status
    api/resumes/[id]/route.ts      Resume download (only for the job's employer)
    actions/                       Server Actions: auth, jobs, applications
  lib/
    db.ts                          Postgres connection, schema creation, demo seed data
    jobs.ts                        Search and data-access queries
    session.ts                     Employer session cookies
```

## Database schema

```
employers    (id, company_name, email UNIQUE, password_hash, website, about, created_at)
jobs         (id, employer_id → employers, title, location, work_mode, job_type, category,
              experience_level, salary_min, salary_max, description, requirements,
              is_open, created_at, updated_at)
applications (id, job_id → jobs, full_name, email, phone, cover_letter,
              resume_filename, resume_mime, resume_size, resume_data, status, created_at,
              UNIQUE(job_id, email))
```

Tables are created automatically on first request, and demo data is added when the database is
empty. Demo employer login: **demo@kestrel.example / demo1234**.

## Run locally

```bash
npm install
cp .env.example .env.local   # optionally set DATABASE_URL
npm run dev
```

Open http://localhost:3000. Without `DATABASE_URL` the app uses an embedded database stored in
`./.data`.

## Deploy to Vercel

1. Push this repository to GitHub.
2. On vercel.com choose **Add New → Project**, import the repository and click **Deploy**.
3. In the project, open **Storage → Create Database → Neon (Postgres)** and connect it to the
   project. This sets `DATABASE_URL` automatically.
4. Open **Deployments**, and **Redeploy** the latest deployment so it picks up the database.

Without step 3 the site still works, but uses temporary demo storage that resets when the
server restarts (a banner says so).
