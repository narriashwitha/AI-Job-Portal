import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Create a real client when configured, or a no-op stub when env vars are missing
// so the app shows a configuration screen instead of crashing to a blank page.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : (null as unknown as ReturnType<typeof createClient>);

export type Profile = {
  id: string;
  full_name: string;
  role: 'seeker' | 'recruiter';
  phone: string;
  location: string;
  bio: string;
  headline: string;
  company: string;
  skills: string[];
  education: Education[];
  experience: Experience[];
  resume_text: string;
  resume_score: number;
  resume_name: string;
  created_at?: string;
  updated_at?: string;
};

export type Education = {
  school: string;
  degree: string;
  field: string;
  start: string;
  end: string;
};

export type Experience = {
  company: string;
  title: string;
  start: string;
  end: string;
  description: string;
};

export type Job = {
  id: string;
  recruiter_id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  type: string;
  category: string;
  skills_required: string[];
  salary_min: number;
  salary_max: number;
  created_at?: string;
  updated_at?: string;
};

export type Application = {
  id: string;
  job_id: string;
  applicant_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  cover_letter: string;
  created_at: string;
  job?: Job;
  applicant?: Profile;
};
