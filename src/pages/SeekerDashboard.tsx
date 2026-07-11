import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, FileText, Briefcase, Target, ArrowRight, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, type Job, type Application } from '../lib/supabase';
import { recommendJobs, profileCompletionPercent } from '../lib/jobRecommender';
import { Card, Badge, ProgressBar, Spinner, Button } from '../components/ui';
import JobCard from '../components/JobCard';

export default function SeekerDashboard() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    Promise.all([
      supabase.from('jobs').select('*').order('created_at', { ascending: false }).then(({ data }) => data || []),
      supabase
        .from('applications')
        .select('*, job(*)')
        .eq('applicant_id', profile.id)
        .order('created_at', { ascending: false })
        .then(({ data }) => data || []),
    ]).then(([j, a]) => {
      setJobs(j);
      setApplications(a as Application[]);
      setLoading(false);
    });
  }, [profile]);

  const recommendations = useMemo(() => {
    if (!profile || jobs.length === 0) return [];
    return recommendJobs(jobs, profile).slice(0, 4);
  }, [profile, jobs]);

  const completion = profile ? profileCompletionPercent(profile) : 0;
  const appliedCount = applications.length;
  const acceptedCount = applications.filter((a) => a.status === 'accepted').length;
  const pendingCount = applications.filter((a) => a.status === 'pending').length;

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Spinner className="w-8 h-8" /></div>;
  if (!profile) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, {profile.full_name.split(' ')[0]}</h1>
        <p className="text-slate-500 mt-1">Here is your job search overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Target} label="Profile Completion" value={`${completion}%`} color="blue" />
        <StatCard icon={FileText} label="Resume Score" value={profile.resume_score > 0 ? `${profile.resume_score}/100` : 'N/A'} color="emerald" />
        <StatCard icon={Briefcase} label="Jobs Applied" value={appliedCount} color="amber" />
        <StatCard icon={CheckCircle2} label="Accepted" value={acceptedCount} color="emerald" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile completion */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-slate-900">Profile Completion</h2>
              <Link to="/profile"><Button variant="ghost" size="sm">Edit <ArrowRight className="w-3.5 h-3.5" /></Button></Link>
            </div>
            <ProgressBar value={completion} className="mb-2" />
            <p className="text-sm text-slate-500">
              {completion < 50 && 'Your profile needs work. Add skills, experience, and education to improve visibility.'}
              {completion >= 50 && completion < 80 && 'Good progress! Add more details to maximize your chances.'}
              {completion >= 80 && 'Excellent! Your profile is comprehensive.'}
            </p>
          </Card>

          {/* Recommended jobs */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Recommended for You</h2>
                <p className="text-sm text-slate-500">AI-matched based on your skills and profile</p>
              </div>
              <Link to="/jobs"><Button variant="outline" size="sm">Browse all</Button></Link>
            </div>
            {recommendations.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {recommendations.map((rec) => <JobCard key={rec.job.id} job={rec.job} matchScore={rec.score} />)}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <Target className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h3 className="font-semibold text-slate-900">No recommendations yet</h3>
                <p className="text-sm text-slate-500 mt-1">Add skills to your profile to get AI-powered job recommendations.</p>
                <Link to="/profile"><Button variant="outline" size="sm" className="mt-4">Add Skills</Button></Link>
              </Card>
            )}
          </div>

          {/* Applied jobs */}
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-4">Your Applications</h2>
            {applications.length > 0 ? (
              <div className="space-y-3">
                {applications.map((app) => (
                  <Card key={app.id} className="p-4">
                    <div className="flex items-center justify-between gap-3">
                      <Link to={`/jobs/${app.job_id}`} className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900 hover:text-blue-600 truncate">{app.job?.title}</h3>
                        <p className="text-sm text-slate-500 truncate">{app.job?.company} • {app.job?.location}</p>
                      </Link>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Applied on {new Date(app.created_at).toLocaleDateString()}</p>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h3 className="font-semibold text-slate-900">No applications yet</h3>
                <p className="text-sm text-slate-500 mt-1">Start applying to jobs that match your skills.</p>
                <Link to="/jobs"><Button size="sm" className="mt-4">Browse Jobs</Button></Link>
              </Card>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Quick stats */}
          <Card className="p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Application Status</h3>
            <div className="space-y-3">
              <StatusRow icon={Clock} label="Pending" count={pendingCount} color="text-amber-600 bg-amber-50" />
              <StatusRow icon={CheckCircle2} label="Accepted" count={acceptedCount} color="text-emerald-600 bg-emerald-50" />
              <StatusRow icon={XCircle} label="Rejected" count={applications.filter(a => a.status === 'rejected').length} color="text-red-600 bg-red-50" />
            </div>
          </Card>

          {/* AI tools */}
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-white">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-slate-900">AI Tools</h3>
            </div>
            <div className="space-y-2">
              <Link to="/resume-analyzer" className="block p-3 bg-white rounded-lg border border-slate-200 hover:border-blue-300 transition-colors">
                <p className="text-sm font-semibold text-slate-900">Resume Analyzer</p>
                <p className="text-xs text-slate-500">Get your resume scored and improved</p>
              </Link>
              <Link to="/interview-prep" className="block p-3 bg-white rounded-lg border border-slate-200 hover:border-blue-300 transition-colors">
                <p className="text-sm font-semibold text-slate-900">Interview Prep</p>
                <p className="text-xs text-slate-500">Generate practice questions</p>
              </Link>
            </div>
          </Card>

          {/* Profile preview */}
          <Card className="p-6">
            <h3 className="font-semibold text-slate-900 mb-3">Your Skills</h3>
            {profile.skills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.map((s) => <Badge key={s} color="blue">{s}</Badge>)}
              </div>
            ) : (
              <p className="text-sm text-slate-400">No skills added. <Link to="/profile" className="text-blue-600 font-medium">Add some</Link>.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string | number; color: string }) {
  const colors: Record<string, string> = {
    blue: 'from-blue-500 to-blue-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
  };
  return (
    <Card className="p-5">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-xs text-slate-500 mt-0.5">{label}</div>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { color: 'amber' | 'green' | 'red'; icon: React.ElementType }> = {
    pending: { color: 'amber', icon: Clock },
    accepted: { color: 'green', icon: CheckCircle2 },
    rejected: { color: 'red', icon: XCircle },
  };
  const c = config[status] || config.pending;
  return <Badge color={c.color} className="capitalize"><c.icon className="w-3 h-3 mr-1" /> {status}</Badge>;
}

function StatusRow({ icon: Icon, label, count, color }: { icon: React.ElementType; label: string; count: number; color: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-sm text-slate-700">{label}</span>
      </div>
      <span className="font-bold text-slate-900">{count}</span>
    </div>
  );
}
