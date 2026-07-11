import type { Job, Profile } from './supabase';

export type JobRecommendation = {
  job: Job;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  reasons: string[];
};

// Computes a match score between a seeker profile and a job.
// Weighting: skill overlap is the strongest signal, followed by location,
// category/skills affinity, and experience presence.
export function recommendJobs(jobs: Job[], profile: Profile): JobRecommendation[] {
  const userSkills = new Set(profile.skills.map((s) => s.toLowerCase().trim()));

  return jobs
    .map((job) => {
      const required = job.skills_required.map((s) => s.toLowerCase().trim());
      const matchedSkills: string[] = [];
      const missingSkills: string[] = [];

      for (let i = 0; i < required.length; i++) {
        const req = required[i];
        const original = job.skills_required[i];
        if (userSkills.has(req)) {
          if (!matchedSkills.includes(original)) matchedSkills.push(original);
        } else if (!missingSkills.includes(original)) {
          missingSkills.push(original);
        }
      }

      const reasons: string[] = [];
      let score = 0;

      if (required.length > 0) {
        const matchRatio = matchedSkills.length / required.length;
        score += matchRatio * 55;
        if (matchedSkills.length > 0) {
          reasons.push(`You match ${matchedSkills.length} of ${required.length} required skills (${Math.round(matchRatio * 100)}%).`);
        }
        if (matchRatio === 1) {
          score += 15;
          reasons.push('You meet all required skills for this role.');
        }
      } else {
        score += 20;
      }

      if (profile.location && job.location) {
        if (job.location.toLowerCase() === 'remote') {
          score += 10;
          reasons.push('This is a remote role, open to any location.');
        } else if (profile.location.toLowerCase().includes(job.location.toLowerCase().split(',')[0].toLowerCase())) {
          score += 12;
          reasons.push(`The job is in ${job.location}, matching your location.`);
        }
      } else if (job.location.toLowerCase() === 'remote') {
        score += 8;
      }

      if (profile.experience && profile.experience.length > 0) {
        score += 8;
        if (profile.experience.length >= 3) reasons.push(`You have ${profile.experience.length} roles listed, showing solid experience.`);
      }

      if (profile.headline && job.title) {
        const headlineWords = profile.headline.toLowerCase().split(/\s+/);
        const titleWords = job.title.toLowerCase().split(/\s+/);
        const overlap = titleWords.filter((w) => w.length > 3 && headlineWords.includes(w)).length;
        if (overlap > 0) {
          score += overlap * 3;
          reasons.push('Your professional headline aligns with this job title.');
        }
      }

      score = Math.min(Math.round(score), 100);

      if (missingSkills.length > 0 && missingSkills.length <= 3) {
        reasons.push(`Consider learning or highlighting: ${missingSkills.join(', ')}.`);
      }

      return { job, score, matchedSkills, missingSkills, reasons };
    })
    .filter((r) => r.score > 5)
    .sort((a, b) => b.score - a.score);
}

export function profileCompletionPercent(profile: Profile): number {
  const fields = [
    profile.full_name,
    profile.headline,
    profile.bio,
    profile.location,
    profile.phone,
  ];
  let pct = 0;
  for (const f of fields) {
    if (f && f.trim().length > 0) pct += 8;
  }
  if (profile.skills.length > 0) pct += 15;
  if (profile.skills.length >= 5) pct += 7;
  if (profile.education.length > 0) pct += 15;
  if (profile.experience.length > 0) pct += 15;
  if (profile.resume_text && profile.resume_text.length > 50) pct += 10;
  return Math.min(pct, 100);
}
