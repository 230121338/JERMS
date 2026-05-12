# JERMS (Jobs & Economic Resilience Management System)

A role-based web application for managing:
- job seekers
- employers
- job postings
- applications
- training programs
- enrollments

The app is built with React + TypeScript + Vite and uses Supabase for authentication and data storage.

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- Supabase (Auth, Postgres, RLS)

## Core Features

- Role-based access control (`admin`, `job_seeker`)
- Login and account registration flow
- Role-adapted menu and default page routing
- CRUD for job postings and applications
- Filtering job postings by:
  - status (`open` / `closed`)
  - employer/company name
- CSV report export buttons on:
  - Job Postings page
  - Applications page

## Roles and Access

- **Admin**
  - Dashboard
  - Job Seekers
  - Employers
  - Job Postings
  - Applications
  - Training
  - Enrollments

- **Job Seeker**
  - Job Postings
  - Applications (own view)
  - Training
  - Enrollments

## Project Structure

```text
src/
  components/         # layout and reusable UI
  contexts/           # auth + recruitment state and data loading
  pages/              # route pages
  integrations/
    supabase/         # Supabase client + generated DB types
supabase/
  migrations/         # SQL schema/policies/seed scripts
  functions/          # Edge Functions (optional)
```

## Environment Variables

Create/update `.env` in the project root:

```env
VITE_SUPABASE_PROJECT_ID="rvqggqbbkrgvzwdtndig"
VITE_SUPABASE_URL="https://rvqggqbbkrgvzwdtndig.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_SUPABASE_PUBLISHABLE_KEY"
```

Use keys from the same Supabase project as `VITE_SUPABASE_URL`.

## Database Setup (Supabase)

Run/apply migrations in this order:

1. `20260407204656_3c5a2fc9-2bec-4260-82ee-796853dfb011.sql`
   - roles, `user_roles`, `profiles`, helper functions
2. `20260429090000_recruitment_tables.sql`
   - `job_postings`, `applications`, policies, seed rows
3. `20260429101500_reference_tables.sql`
   - `employers`, `job_seekers`, `training_programs`, `enrollments`, policies, seed rows
4. `20260512090000_job_seeker_self_signup_policy.sql`
   - self-signup insert/update policy for `job_seekers`

> If you run SQL manually in Dashboard, use **SQL Editor** and execute each migration script.

## Auth/Signup Notes

- Signup currently uses Supabase Auth sign-up and then writes profile data to `job_seekers`.
- For test environments, if you hit `email rate limit exceeded`:
  - Supabase Dashboard -> Authentication -> Providers -> Email
  - Disable email confirmation for faster testing.

## Run Locally

Install dependencies:

```bash
npm install
```

Start dev server:

```bash
npm run dev
```

Build:

```bash
npm run build
```

Run tests:

```bash
npm test
```

## Common Troubleshooting

### 1) `Database error querying schema`
Usually means role/function/table migration is missing. Re-run the base auth/role migration and verify:
- `public.app_role`
- `public.user_roles`
- `public.get_user_role(uuid)`

### 2) Signup fails with `email rate limit exceeded`
Too many auth emails were triggered quickly. Disable email confirmation in test mode or wait for cooldown.

### 3) New data not appearing in Supabase
Confirm migrations are applied and RLS policies are present. This project now writes runtime data through Supabase-backed contexts.

## Scripts

- `npm run dev` - start development server
- `npm run build` - production build
- `npm run preview` - preview production build
- `npm run lint` - run ESLint
- `npm test` - run Vitest once
- `npm run test:watch` - run Vitest in watch mode

## License

Use according to your organization/class requirements.
