import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, DollarSign, Briefcase, Clock, ArrowLeft, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { supabase, type Job } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Button, Badge, Card, Textarea, Spinner } from '../components/ui';
import { generateInterviewPrep } from '../lib/interviewAssistant';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile, session } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasApplied, setHasApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('jobs')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data) {
          setLoading(false);
          return;
        }
        setJob(data as Job);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    if (!id || !session) return;
    supabase
      .from('applications')
      .select('id')
      .eq('job_id', id)
      .eq('applicant_id', session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        setHasApplied(!!data);
      });
  }, [id, session]);

  const handleApply = async () => {
    if (!session || !profile) {
      navigate('/login');
      return;
    }
    if (profile.role !== 'seeker') {
      setApplyError('Only job seekers can apply for jobs.');
      return;
    }
    setApplying(true);
    setApplyError('');

    const { error } = await supabase.from('applications').insert({
      job_id: id,
      applicant_id: session.user.id,
      cover_letter: coverLetter,
    });

    setApplying(false);
    if (error) {
      setApplyError(error.message.includes('duplicate') ? 'You have already applied for this job.' : error.message);
    } else {
      setApplySuccess(true);
      setHasApplied(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center"><Spinner className="w-8 h-8" /></div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-900">Job not found</h2>
        <p className="text-slate-500 mt-1">This job may have been removed.</p>
        <Link to="/jobs"><Button variant="outline" className="mt-4"><ArrowLeft className="w-4 h-4" /> Back to jobs</Button></Link>
      </div>
    );
  }

  const typeColors: Record<string, 'blue' | 'green' | 'amber' | 'purple'> = {
    'full-time': 'blue', 'part-time': 'green', 'contract': 'amber', 'internship': 'purple',
  };
  const interviewPrep = generateInterviewPrep(job.title, job.category, job.skills_required);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to jobs
      </Link>

      <Card className="p-6 sm:p-8 mb-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shrink-0 shadow-md">
            <Briefcase className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
            <p className="text-lg text-slate-600">{job.company}</p>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}</span>
              <span className="inline-flex items-center gap-1"><Clock className="w-4 h-4" /> {new Date(job.created_at || Date.now()).toLocaleDateString()}</span>
              {job.salary_max > 0 && (
                <span className="inline-flex items-center gap-1"><DollarSign className="w-4 h-4" /> ${(job.salary_min / 1000).toFixed(0)}k–${(job.salary_max / 1000).toFixed(0)}k</span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 mt-3">
              <Badge color={typeColors[job.type] || 'slate'}>{job.type}</Badge>
              {job.category && <Badge color="slate">{job.category}</Badge>}
            </div>
          </div>
        </div>

        <div className="prose prose-slate max-w-none">
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Job Description</h2>
          <p className="text-slate-600 leading-relaxed whitespace-pre-line">{job.description}</p>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Required Skills</h3>
          <div className="flex flex-wrap gap-2">
            {job.skills_required.map((s) => (
              <Badge key={s} color="blue">{s}</Badge>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Apply section */}
        <Card className="p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900 mb-1">Apply for this position</h2>
          <p className="text-sm text-slate-500 mb-4">Add a cover letter to strengthen your application.</p>

          {applySuccess ? (
            <div className="p-4 bg-emerald-50 rounded-xl flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-emerald-800">Application submitted!</p>
                <p className="text-sm text-emerald-700 mt-0.5">You can track its status in your dashboard.</p>
              </div>
            </div>
          ) : hasApplied ? (
            <div className="p-4 bg-blue-50 rounded-xl flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-blue-800">You have already applied</p>
                <p className="text-sm text-blue-700 mt-0.5">Check your dashboard for application status updates.</p>
              </div>
            </div>
          ) : !session ? (
            <div className="text-center py-6">
              <p className="text-slate-600 mb-4">Sign in to apply for this job.</p>
              <Link to="/login"><Button>Sign In to Apply</Button></Link>
            </div>
          ) : profile?.role === 'recruiter' ? (
            <div className="p-4 bg-amber-50 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800">Recruiter accounts cannot apply for jobs. Switch to a job seeker account to apply.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <Textarea
                label="Cover Letter (optional)"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Tell the employer why you are a great fit for this role..."
                rows={5}
              />
              {applyError && <p className="text-sm text-red-600">{applyError}</p>}
              <Button onClick={handleApply} disabled={applying} size="lg">
                {applying ? 'Submitting...' : 'Submit Application'}
              </Button>
            </div>
          )}
        </Card>

        {/* Interview prep preview */}
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-white">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-900">AI Interview Prep</h3>
          </div>
          <p className="text-sm text-slate-600 mb-4">{interviewPrep.roleOverview}</p>
          <div className="space-y-2 mb-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Sample Questions:</p>
            {interviewPrep.questions.slice(0, 3).map((q, i) => (
              <div key={i} className="text-sm text-slate-700 bg-white rounded-lg p-3 border border-slate-200">
                {q.question}
              </div>
            ))}
          </div>
          {profile?.role === 'seeker' ? (
            <Link to="/interview-prep"><Button variant="outline" size="sm" className="w-full">Full Interview Prep</Button></Link>
          ) : (
            <Link to="/register"><Button variant="outline" size="sm" className="w-full">Sign up to prepare</Button></Link>
          )}
        </Card>
      </div>
    </div>
  );
}
