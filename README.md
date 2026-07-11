# HireAI – AI-Powered Job Portal

An intelligent recruitment and career management platform that connects job seekers with employers. Features AI-powered resume analysis, smart job recommendations, and an interview preparation assistant.

## Features

### Authentication & Roles
- Email/password registration and login (Supabase Auth)
- Two user roles: **Job Seeker** and **Recruiter**
- Role-based access control with protected routes

### Job Seeker
- Create and update a rich profile (skills, education, experience, resume)
- Upload resume for AI analysis (plain text)
- Browse and search jobs by title, skill, or location
- Filter by job type, category, and location
- Apply for jobs with optional cover letter
- Track application status (pending, accepted, rejected)
- Dashboard with profile completion, recommended jobs, and application stats

### Recruiter
- Create a recruiter profile with company info
- Post, edit, and delete job openings
- View applicants for each job
- Accept or reject applications
- Dashboard with posting stats and applicant management

### AI Features

1. **AI Resume Analyzer** – Extracts skills from uploaded resumes, scores the resume (0–100) based on structure, content, and keyword presence, and provides actionable improvement suggestions.

2. **AI Job Recommendation Engine** – Matches seeker skills, location, and experience against job requirements, computing a compatibility score for each job.

3. **AI Interview Preparation Assistant** – Generates tailored interview questions (technical, behavioral, role-specific) and preparation tips based on the target job title, category, and required skills.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, React Router, Lucide Icons |
| Backend | Supabase (PostgreSQL, Auth, Row Level Security) |
| AI | Client-side rule-based engines (resume analysis, job matching, interview generation) |

## Getting Started

### Prerequisites
- Node.js 18+
- npm
- A free [Supabase](https://supabase.com) account

### Step-by-step Setup

**1. Install dependencies**

```bash
npm install
```

**2. Create a Supabase project**

Go to [supabase.com](https://supabase.com) and create a new free project. Wait for it to finish provisioning.

**3. Set up environment variables**

Copy the example env file and fill in your Supabase credentials:

```bash
cp .env.example .env
```

Open `.env` and add your project's URL and anon key (found in Supabase Dashboard → Settings → API):

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**4. Run the database migration**

Open the Supabase Dashboard → SQL Editor, then copy and paste the contents of `supabase/migrations/20260711153202_create_job_portal_schema.sql` and click Run. This creates the `profiles`, `jobs`, and `applications` tables with Row Level Security policies.

**5. Start the dev server**

```bash
npm run dev
```

Open the URL shown in your terminal (usually `http://localhost:5173`) in your browser.

> **Important:** The `.env` file is excluded from the zip download (it's in `.gitignore` for security). You must create it manually as described above. If the env vars are missing, the app will show a configuration screen with instructions instead of a blank page.

### Build

```bash
npm run build
```

### Demo Account

A seed recruiter account is pre-configured:

| Field | Value |
|-------|-------|
| Email | `sarah.chen@techflow.example` |
| Password | `Password123!` |

This account has 8 sample job postings across Engineering, Design, Product, Data, and Marketing categories.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui.tsx           # Button, Card, Input, Badge, etc.
│   ├── Navbar.tsx       # Top navigation with auth state
│   ├── Footer.tsx       # Site footer
│   ├── Layout.tsx       # Page wrapper (Navbar + Footer)
│   ├── JobCard.tsx      # Job listing card
│   └── ProtectedRoute.tsx  # Auth-guarded route wrapper
├── context/
│   └── AuthContext.tsx  # Supabase auth state + profile management
├── lib/
│   ├── supabase.ts      # Supabase client + TypeScript types
│   ├── resumeAnalyzer.ts     # AI resume analysis engine
│   ├── jobRecommender.ts     # AI job matching engine
│   └── interviewAssistant.ts # AI interview prep engine
├── pages/
│   ├── Home.tsx         # Landing page
│   ├── About.tsx        # About page
│   ├── Register.tsx     # Sign up (role selection)
│   ├── Login.tsx        # Sign in
│   ├── Jobs.tsx         # Job listing with search/filter
│   ├── JobDetails.tsx   # Single job + apply form
│   ├── Dashboard.tsx    # Role-aware dashboard router
│   ├── SeekerDashboard.tsx
│   ├── RecruiterDashboard.tsx
│   ├── Profile.tsx      # Edit profile (seeker/recruiter)
│   ├── ResumeAnalyzer.tsx    # AI resume analysis page
│   └── InterviewAssistant.tsx # AI interview prep page
├── App.tsx              # Router + route definitions
├── main.tsx             # Entry point
└── index.css            # Tailwind + global styles
```

## Database Schema

### profiles
Stores user profile data linked to Supabase Auth. Includes role, skills, education, experience, and resume data.

### jobs
Job postings created by recruiters. Publicly readable; only the owning recruiter can modify.

### applications
Tracks job applications. Seekers can apply once per job. Recruiters can update status for applications on jobs they own.

All tables use Row Level Security (RLS) with ownership-based policies.

## API & Data Flow

The frontend communicates directly with Supabase via the `@supabase/supabase-js` client:
- **Auth**: `supabase.auth.signUp()`, `signInWithPassword()`, `signOut()`
- **Profiles**: direct CRUD on the `profiles` table
- **Jobs**: direct CRUD on the `jobs` table (public read, owner-scoped write)
- **Applications**: direct CRUD on the `applications` table (seeker inserts, recruiter updates)

RLS policies enforce ownership at the database level, so no separate API layer is needed.

## License

MIT
