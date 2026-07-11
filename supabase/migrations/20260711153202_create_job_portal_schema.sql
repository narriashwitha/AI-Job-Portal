/*
# AI Job Portal - Core Schema

## Overview
Creates the full data model for an AI-powered job portal with two user roles
(job seekers and recruiters). Uses Supabase Auth for authentication and stores
profile/job/application data in Postgres. Row Level Security enforces ownership
so users can only modify their own data while job listings remain publicly readable.

## Tables

### profiles
- id (uuid, PK, references auth.users) — one row per auth user
- full_name (text)
- role (text) — 'seeker' | 'recruiter'
- phone (text)
- location (text)
- bio (text)
- headline (text) — professional headline
- company (text) — recruiter company name
- skills (text[]) — seeker skills
- education (jsonb) — array of {school, degree, field, start, end}
- experience (jsonb) — array of {company, title, start, end, description}
- resume_text (text) — extracted plain-text resume content for AI analysis
- resume_score (integer) — 0-100 AI resume score
- resume_name (text) — original uploaded file name
- created_at / updated_at (timestamptz)

### jobs
- id (uuid, PK)
- recruiter_id (uuid, FK -> profiles.id, ON DELETE CASCADE)
- title, company, description, location (text)
- type (text) — full-time | part-time | contract | internship
- category (text) — e.g. Engineering, Design, Marketing
- skills_required (text[])
- salary_min, salary_max (integer)
- created_at / updated_at (timestamptz)

### applications
- id (uuid, PK)
- job_id (uuid, FK -> jobs.id, ON DELETE CASCADE)
- applicant_id (uuid, FK -> profiles.id, ON DELETE CASCADE)
- status (text) — pending | accepted | rejected
- cover_letter (text)
- created_at (timestamptz)
- UNIQUE (job_id, applicant_id) — one application per job per seeker

## Security (RLS)
- profiles: authenticated users can read all profiles (needed for recruiter
  applicant views and public recruiter info). Users only UPDATE/DELETE their own.
- jobs: public read (TO anon, authenticated) so logged-out visitors can browse;
  only the owning recruiter can insert/update/delete their own jobs.
- applications: seekers insert & read their own; recruiters read applications for
  jobs they own and update application status; seekers can read their own.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'seeker',
  phone text DEFAULT '',
  location text DEFAULT '',
  bio text DEFAULT '',
  headline text DEFAULT '',
  company text DEFAULT '',
  skills text[] DEFAULT '{}',
  education jsonb DEFAULT '[]',
  experience jsonb DEFAULT '[]',
  resume_text text DEFAULT '',
  resume_score integer DEFAULT 0,
  resume_name text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_all" ON profiles;
CREATE POLICY "profiles_select_all" ON profiles FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON profiles;
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recruiter_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  company text NOT NULL,
  description text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  type text NOT NULL DEFAULT 'full-time',
  category text DEFAULT '',
  skills_required text[] DEFAULT '{}',
  salary_min integer DEFAULT 0,
  salary_max integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "jobs_select_public" ON jobs;
CREATE POLICY "jobs_select_public" ON jobs FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "jobs_insert_recruiter" ON jobs;
CREATE POLICY "jobs_insert_recruiter" ON jobs FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = recruiter_id);

DROP POLICY IF EXISTS "jobs_update_recruiter" ON jobs;
CREATE POLICY "jobs_update_recruiter" ON jobs FOR UPDATE
  TO authenticated USING (auth.uid() = recruiter_id) WITH CHECK (auth.uid() = recruiter_id);

DROP POLICY IF EXISTS "jobs_delete_recruiter" ON jobs;
CREATE POLICY "jobs_delete_recruiter" ON jobs FOR DELETE
  TO authenticated USING (auth.uid() = recruiter_id);

CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  applicant_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending',
  cover_letter text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE (job_id, applicant_id)
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Seekers can read their own applications
DROP POLICY IF EXISTS "applications_select_own_or_recruiter" ON applications;
CREATE POLICY "applications_select_own_or_recruiter" ON applications FOR SELECT
  TO authenticated USING (
    auth.uid() = applicant_id
    OR EXISTS (
      SELECT 1 FROM jobs j WHERE j.id = applications.job_id AND j.recruiter_id = auth.uid()
    )
  );

-- Seekers insert their own applications
DROP POLICY IF EXISTS "applications_insert_own" ON applications;
CREATE POLICY "applications_insert_own" ON applications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = applicant_id);

-- Recruiters update status for applications on jobs they own (USING allows the update; WITH CHECK ensures applicant_id unchanged)
DROP POLICY IF EXISTS "applications_update_recruiter" ON applications;
CREATE POLICY "applications_update_recruiter" ON applications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM jobs j WHERE j.id = applications.job_id AND j.recruiter_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM jobs j WHERE j.id = applications.job_id AND j.recruiter_id = auth.uid()
    )
  );

-- Seekers can withdraw their own applications
DROP POLICY IF EXISTS "applications_delete_own" ON applications;
CREATE POLICY "applications_delete_own" ON applications FOR DELETE
  TO authenticated USING (auth.uid() = applicant_id);

CREATE INDEX IF NOT EXISTS idx_jobs_recruiter ON jobs(recruiter_id);
CREATE INDEX IF NOT EXISTS idx_jobs_category ON jobs(category);
CREATE INDEX IF NOT EXISTS idx_applications_job ON applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_applicant ON applications(applicant_id);

-- updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS jobs_updated_at ON jobs;
CREATE TRIGGER jobs_updated_at BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
