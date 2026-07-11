import { Link } from 'react-router-dom';
import { MapPin, DollarSign, Briefcase, Clock } from 'lucide-react';
import type { Job } from '../lib/supabase';
import { Badge, Card } from './ui';

const typeColors: Record<string, 'blue' | 'green' | 'amber' | 'purple'> = {
  'full-time': 'blue',
  'part-time': 'green',
  'contract': 'amber',
  'internship': 'purple',
};

export default function JobCard({ job, matchScore }: { job: Job; matchScore?: number }) {
  return (
    <Link to={`/jobs/${job.id}`}>
      <Card className="p-5 h-full hover:shadow-md hover:border-blue-200 transition-all duration-200 group">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shrink-0 shadow-sm">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate">{job.title}</h3>
              <p className="text-sm text-slate-500 truncate">{job.company}</p>
            </div>
          </div>
          {matchScore !== undefined && (
            <div className="shrink-0 text-right">
              <div className={`text-lg font-bold ${matchScore >= 70 ? 'text-emerald-600' : matchScore >= 40 ? 'text-amber-600' : 'text-slate-400'}`}>
                {matchScore}%
              </div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">Match</div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-3">
          <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
          <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {new Date(job.created_at || Date.now()).toLocaleDateString()}</span>
          {job.salary_max > 0 && (
            <span className="inline-flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> ${(job.salary_min / 1000).toFixed(0)}k–${(job.salary_max / 1000).toFixed(0)}k</span>
          )}
        </div>

        <p className="text-sm text-slate-600 line-clamp-2 mb-4">{job.description}</p>

        <div className="flex flex-wrap gap-1.5 items-center">
          <Badge color={typeColors[job.type] || 'slate'}>{job.type}</Badge>
          {job.category && <Badge color="slate">{job.category}</Badge>}
          {job.skills_required.slice(0, 3).map((s) => (
            <Badge key={s} color="blue">{s}</Badge>
          ))}
          {job.skills_required.length > 3 && (
            <span className="text-xs text-slate-400 font-medium">+{job.skills_required.length - 3} more</span>
          )}
        </div>
      </Card>
    </Link>
  );
}
