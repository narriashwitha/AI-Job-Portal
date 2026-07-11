import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Search, Brain, Sparkles, FileText, Users, TrendingUp, ArrowRight, CheckCircle2, Target, Zap } from 'lucide-react';
import { supabase, type Job } from '../lib/supabase';
import { Button, Card, Badge } from '../components/ui';
import JobCard from '../components/JobCard';

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(6)
      .then(({ data }) => {
        setJobs(data || []);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        <div className="absolute top-20 right-10 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-blue-300/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <Badge color="blue" className="bg-white/15 text-blue-100 ring-white/20 mb-6">
              <Zap className="w-3 h-3 mr-1" /> AI-Powered Recruitment
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.1]">
              Find your next role with <span className="text-blue-200">AI intelligence</span>
            </h1>
            <p className="mt-6 text-lg text-blue-100 max-w-2xl leading-relaxed">
              HireAI matches your skills to the right jobs, analyzes your resume, and prepares
              you for interviews — all powered by intelligent algorithms.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link to="/jobs">
                <Button size="lg" variant="secondary" className="bg-white text-blue-700 hover:bg-blue-50">
                  <Search className="w-5 h-5" /> Browse Jobs
                </Button>
              </Link>
              <Link to="/register">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                  Get Started Free <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-6 max-w-lg">
              <div>
                <div className="text-3xl font-bold text-white">{jobs.length > 0 ? '8+' : '—'}</div>
                <div className="text-sm text-blue-200">Active Jobs</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">3</div>
                <div className="text-sm text-blue-200">AI Tools</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">2</div>
                <div className="text-sm text-blue-200">User Roles</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Badge color="blue" className="mb-4">Features</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">AI tools that give you an edge</h2>
          <p className="mt-4 text-slate-600">Three intelligent systems working together to advance your career.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <FeatureCard
            icon={FileText}
            title="AI Resume Analyzer"
            description="Upload your resume and get instant analysis: skill extraction, a score, and actionable improvement suggestions."
            color="from-blue-500 to-blue-600"
          />
          <FeatureCard
            icon={Target}
            title="Smart Job Matching"
            description="Our recommendation engine matches your skills and profile to jobs, showing you a compatibility score for each."
            color="from-emerald-500 to-emerald-600"
          />
          <FeatureCard
            icon={Sparkles}
            title="Interview Prep Assistant"
            description="Generate tailored interview questions and preparation tips based on the specific role you are targeting."
            color="from-amber-500 to-orange-500"
          />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge color="blue" className="mb-4">How it works</Badge>
              <h2 className="text-3xl font-bold text-slate-900 mb-6">A smarter way to job hunt</h2>
              <div className="space-y-5">
                {[
                  { title: 'Create your profile', desc: 'Add your skills, experience, and education. Upload your resume for AI analysis.' },
                  { title: 'Get AI recommendations', desc: 'Our matching engine finds jobs that fit your skills and ranks them by compatibility.' },
                  { title: 'Apply with confidence', desc: 'Use the interview prep tool to prepare, then apply with tailored applications.' },
                  { title: 'Track your progress', desc: 'Monitor application statuses and refine your profile based on AI suggestions.' },
                ].map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm">{i + 1}</div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{step.title}</h3>
                      <p className="text-sm text-slate-600 mt-0.5">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Users, label: 'For Job Seekers', points: ['AI resume scoring', 'Personalized job matches', 'Interview question generator', 'Application tracking'] },
                { icon: TrendingUp, label: 'For Recruiters', points: ['Post unlimited jobs', 'View applicant profiles', 'Manage applications', 'Accept or reject candidates'] },
              ].map((card, i) => (
                <Card key={i} className={`p-6 ${i === 1 ? 'translate-y-6' : ''}`}>
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                    <card.icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-3">{card.label}</h3>
                  <ul className="space-y-2">
                    {card.points.map((p) => (
                      <li key={p} className="flex items-start gap-2 text-sm text-slate-600">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {p}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured jobs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <Badge color="blue" className="mb-3">Featured</Badge>
            <h2 className="text-3xl font-bold text-slate-900">Latest job openings</h2>
          </div>
          <Link to="/jobs" className="hidden sm:block">
            <Button variant="outline" size="sm">View all <ArrowRight className="w-4 h-4" /></Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse h-56" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        )}

        <div className="text-center mt-10 sm:hidden">
          <Link to="/jobs"><Button variant="outline">View all jobs <ArrowRight className="w-4 h-4" /></Button></Link>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-10 sm:p-16 text-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl" />
          <div className="relative">
            <Brain className="w-10 h-10 text-blue-400 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-white">Ready to find your next opportunity?</h2>
            <p className="mt-3 text-slate-300 max-w-xl mx-auto">Create a free account and let our AI tools guide your career search.</p>
            <Link to="/register" className="inline-block mt-6">
              <Button size="lg"><ArrowRight className="w-5 h-5" /> Get Started Free</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, color }: { icon: React.ElementType; title: string; description: string; color: string }) {
  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-md`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <h3 className="font-bold text-lg text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
    </Card>
  );
}
