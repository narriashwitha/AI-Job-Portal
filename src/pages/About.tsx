import { Target, Brain, Users, TrendingUp, Shield, Zap, Heart, Award } from 'lucide-react';
import { Badge, Card } from '../components/ui';

export default function About() {
  return (
    <div>
      <section className="bg-gradient-to-br from-blue-700 to-blue-800 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge color="blue" className="bg-white/15 text-blue-100 ring-white/20 mb-4">About HireAI</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Intelligent recruitment, reimagined
          </h1>
          <p className="mt-6 text-lg text-blue-100 leading-relaxed">
            HireAI is a full-stack job portal that uses AI to bridge the gap between talent and
            opportunity. We help job seekers present their best selves and help recruiters find
            the right candidates faster.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Our mission</h2>
            <p className="text-slate-600 leading-relaxed">
              Traditional job portals are passive — they list jobs and hope you find the right one.
              We believe the process should be intelligent. HireAI uses AI to analyze your resume,
              match you to relevant jobs, and prepare you for interviews, so you can put your best
              foot forward every time.
            </p>
            <p className="text-slate-600 leading-relaxed mt-4">
              For recruiters, we provide a clean dashboard to post jobs, review applicants, and
              manage hiring — all in one place. No more scattered spreadsheets or lost emails.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Brain, label: 'AI-Powered', value: '3 intelligent tools' },
              { icon: Users, label: 'Two Roles', value: 'Seekers & Recruiters' },
              { icon: Shield, label: 'Secure', value: 'Row-level security' },
              { icon: TrendingUp, label: 'Smart Matching', value: 'Skill-based scoring' },
            ].map((item) => (
              <Card key={item.label} className="p-6">
                <item.icon className="w-8 h-8 text-blue-600 mb-3" />
                <div className="font-semibold text-slate-900">{item.label}</div>
                <div className="text-sm text-slate-500 mt-0.5">{item.value}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white border-y border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-slate-900">What makes us different</h2>
            <p className="mt-4 text-slate-600">Three core pillars that set HireAI apart from traditional job boards.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Target, title: 'Precision Matching', desc: 'Our recommendation engine scores each job against your profile using skill overlap, location, and experience signals — not just keyword matches.' },
              { icon: Zap, title: 'Instant AI Analysis', desc: 'Get a resume score and actionable improvement suggestions in seconds. No waiting, no human review needed.' },
              { icon: Award, title: 'Interview Ready', desc: 'Walk into any interview prepared. Our assistant generates role-specific questions and tips tailored to the job you are applying for.' },
            ].map((f) => (
              <Card key={f.title} className="p-6">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                  <f.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-4 gap-6 text-center">
          {[
            { value: '3', label: 'AI Tools' },
            { value: '2', label: 'User Roles' },
            { value: '8+', label: 'Job Listings' },
            { value: '100%', label: 'Responsive' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-4xl font-bold text-blue-600">{stat.value}</div>
              <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <Card className="p-10 text-center bg-gradient-to-br from-slate-50 to-blue-50">
          <Heart className="w-10 h-10 text-blue-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900">Built for the modern job market</h2>
          <p className="mt-3 text-slate-600 max-w-xl mx-auto">
            HireAI is a production-ready full-stack application demonstrating modern web development
            with React, Supabase, and AI-driven features — suitable for real-world deployment.
          </p>
        </Card>
      </section>
    </div>
  );
}
