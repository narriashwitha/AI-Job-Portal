import { useEffect, useState } from 'react';
import { Plus, Briefcase, Users, CheckCircle2, Clock, Edit2, Trash2, X, Mail, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, type Job, type Profile } from '../lib/supabase';
import { Card, Button, Badge, Spinner, Input, Textarea, Select } from '../components/ui';

type ApplicantWithApp = Profile & { application_id: string; status: string; cover_letter: string; applied_at: string };

export default function RecruiterDashboard() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [selectedJobApplicants, setSelectedJobApplicants] = useState<Job | null>(null);
  const [applicants, setApplicants] = useState<ApplicantWithApp[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  useEffect(() => {
    if (!profile) return;
    loadJobs();
  }, [profile]);

  const loadJobs = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from('jobs')
      .select('*')
      .eq('recruiter_id', profile.id)
      .order('created_at', { ascending: false });
    setJobs(data || []);
    setLoading(false);
  };

  const loadApplicants = async (job: Job) => {
    setSelectedJobApplicants(job);
    setLoadingApplicants(true);
    const { data: apps } = await supabase
      .from('applications')
      .select('id, status, cover_letter, created_at, applicant_id')
      .eq('job_id', job.id)
      .order('created_at', { ascending: false });

    if (apps && apps.length > 0) {
      const applicantIds = apps.map((a) => a.applicant_id);
      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .in('id', applicantIds);

      const combined: ApplicantWithApp[] = (profiles || []).map((p) => {
        const app = apps.find((a) => a.applicant_id === p.id);
        return {
          ...p,
          application_id: app?.id || '',
          status: app?.status || 'pending',
          cover_letter: app?.cover_letter || '',
          applied_at: app?.created_at || '',
        } as ApplicantWithApp;
      });
      setApplicants(combined);
    } else {
      setApplicants([]);
    }
    setLoadingApplicants(false);
  };

  const updateApplicationStatus = async (applicationId: string, status: 'accepted' | 'rejected') => {
    const { error } = await supabase
      .from('applications')
      .update({ status })
      .eq('id', applicationId);
    if (!error) {
      setApplicants(applicants.map((a) => (a.application_id === applicationId ? { ...a, status } : a)));
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job? All applications for it will also be removed.')) return;
    const { error } = await supabase.from('jobs').delete().eq('id', jobId);
    if (!error) {
      setJobs(jobs.filter((j) => j.id !== jobId));
      if (selectedJobApplicants?.id === jobId) setSelectedJobApplicants(null);
    }
  };

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Spinner className="w-8 h-8" /></div>;
  if (!profile) return null;

  const totalApplicants = jobs.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Recruiter Dashboard</h1>
          <p className="text-slate-500 mt-1">{profile.company || 'Your company'} • Manage your job postings</p>
        </div>
        <Button onClick={() => { setEditingJob(null); setShowJobForm(true); }}>
          <Plus className="w-4 h-4" /> Post a Job
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card className="p-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-3">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{jobs.length}</div>
          <div className="text-xs text-slate-500 mt-0.5">Active Jobs</div>
        </Card>
        <Card className="p-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center mb-3">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{totalApplicants}</div>
          <div className="text-xs text-slate-500 mt-0.5">Total Job Posts</div>
        </Card>
        <Card className="p-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center mb-3">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{applicants.length}</div>
          <div className="text-xs text-slate-500 mt-0.5">Current Applicants</div>
        </Card>
      </div>

      {/* Jobs list */}
      <h2 className="text-lg font-bold text-slate-900 mb-4">Your Job Postings</h2>
      {jobs.length === 0 ? (
        <Card className="p-12 text-center">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="font-semibold text-slate-900">No jobs posted yet</h3>
          <p className="text-sm text-slate-500 mt-1">Post your first job to start receiving applications.</p>
          <Button className="mt-4" onClick={() => { setEditingJob(null); setShowJobForm(true); }}>
            <Plus className="w-4 h-4" /> Post a Job
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card key={job.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-slate-900 text-lg">{job.title}</h3>
                    <Badge color="blue">{job.type}</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mb-2">{job.location} • {job.category}</p>
                  <p className="text-sm text-slate-600 line-clamp-2 mb-3">{job.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skills_required.slice(0, 5).map((s) => <Badge key={s} color="slate">{s}</Badge>)}
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => loadApplicants(job)}>
                    <Users className="w-4 h-4" /> Applicants
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => { setEditingJob(job); setShowJobForm(true); }}>
                    <Edit2 className="w-4 h-4" /> Edit
                  </Button>
                  <button onClick={() => handleDeleteJob(job.id)} className="text-sm text-red-500 hover:text-red-700 font-medium inline-flex items-center gap-1 px-3 py-1.5">
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Job form modal */}
      {showJobForm && (
        <JobFormModal
          job={editingJob}
          onClose={() => { setShowJobForm(false); setEditingJob(null); }}
          onSaved={() => { setShowJobForm(false); setEditingJob(null); loadJobs(); }}
        />
      )}

      {/* Applicants modal */}
      {selectedJobApplicants && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedJobApplicants(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-slate-200 p-5 flex items-center justify-between rounded-t-2xl">
              <div>
                <h3 className="font-bold text-slate-900">Applicants for {selectedJobApplicants.title}</h3>
                <p className="text-sm text-slate-500">{applicants.length} applications</p>
              </div>
              <button onClick={() => setSelectedJobApplicants(null)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5">
              {loadingApplicants ? (
                <div className="flex justify-center py-12"><Spinner className="w-8 h-8" /></div>
              ) : applicants.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">No applications yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applicants.map((app) => (
                    <div key={app.application_id} className="p-4 border border-slate-200 rounded-xl">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <h4 className="font-semibold text-slate-900">{app.full_name}</h4>
                          <p className="text-sm text-slate-500">{app.headline || 'No headline set'}</p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                            {app.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {app.location}</span>}
                            <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3" /> Contact via profile</span>
                          </div>
                        </div>
                        <Badge color={app.status === 'accepted' ? 'green' : app.status === 'rejected' ? 'red' : 'amber'} className="capitalize">
                          {app.status}
                        </Badge>
                      </div>

                      {app.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {app.skills.slice(0, 6).map((s) => <Badge key={s} color="blue">{s}</Badge>)}
                        </div>
                      )}

                      {app.cover_letter && (
                        <p className="text-sm text-slate-600 bg-slate-50 rounded-lg p-3 mb-3">{app.cover_letter}</p>
                      )}

                      <div className="flex gap-2">
                        {app.status === 'pending' && (
                          <>
                            <Button size="sm" onClick={() => updateApplicationStatus(app.application_id, 'accepted')}>
                              <CheckCircle2 className="w-4 h-4" /> Accept
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => updateApplicationStatus(app.application_id, 'rejected')}>
                              <X className="w-4 h-4" /> Reject
                            </Button>
                          </>
                        )}
                        {app.status === 'accepted' && (
                          <Button size="sm" variant="outline" onClick={() => updateApplicationStatus(app.application_id, 'rejected')}>
                            <X className="w-4 h-4" /> Move to Rejected
                          </Button>
                        )}
                        {app.status === 'rejected' && (
                          <Button size="sm" onClick={() => updateApplicationStatus(app.application_id, 'accepted')}>
                            <CheckCircle2 className="w-4 h-4" /> Accept
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function JobFormModal({ job, onClose, onSaved }: { job: Job | null; onClose: () => void; onSaved: () => void }) {
  const { profile } = useAuth();
  const [title, setTitle] = useState(job?.title || '');
  const [company, setCompany] = useState(job?.company || profile?.company || '');
  const [description, setDescription] = useState(job?.description || '');
  const [location, setLocation] = useState(job?.location || '');
  const [type, setType] = useState(job?.type || 'full-time');
  const [category, setCategory] = useState(job?.category || 'Engineering');
  const [salaryMin, setSalaryMin] = useState(job?.salary_min?.toString() || '');
  const [salaryMax, setSalaryMax] = useState(job?.salary_max?.toString() || '');
  const [skillsInput, setSkillsInput] = useState((job?.skills_required || []).join(', '));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!profile) return;
    if (!title.trim() || !company.trim() || !description.trim()) {
      setError('Title, company, and description are required.');
      return;
    }
    setSaving(true);
    setError('');
    const skills = skillsInput.split(',').map((s) => s.trim()).filter(Boolean);
    const payload = {
      recruiter_id: profile.id,
      title: title.trim(),
      company: company.trim(),
      description: description.trim(),
      location: location.trim() || 'Remote',
      type,
      category,
      skills_required: skills,
      salary_min: parseInt(salaryMin) || 0,
      salary_max: parseInt(salaryMax) || 0,
    };

    const { error } = job
      ? await supabase.from('jobs').update(payload).eq('id', job.id)
      : await supabase.from('jobs').insert(payload);

    setSaving(false);
    if (error) {
      setError(error.message);
    } else {
      onSaved();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-slate-200 p-5 flex items-center justify-between rounded-t-2xl">
          <h3 className="font-bold text-slate-900 text-lg">{job ? 'Edit Job' : 'Post a New Job'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Job Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Senior Frontend Engineer" />
            <Input label="Company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. TechFlow Solutions" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. San Francisco, CA or Remote" />
            <Select label="Job Type" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </Select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Engineering</option>
              <option>Design</option>
              <option>Product</option>
              <option>Data</option>
              <option>Marketing</option>
              <option>Sales</option>
              <option>Operations</option>
            </Select>
            <div className="grid grid-cols-2 gap-2">
              <Input label="Salary Min ($)" type="number" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} placeholder="80000" />
              <Input label="Salary Max ($)" type="number" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} placeholder="120000" />
            </div>
          </div>
          <Textarea label="Job Description" value={description} onChange={(e) => setDescription(e.target.value)} rows={5} placeholder="Describe the role, responsibilities, and what you are looking for..." />
          <Input label="Required Skills (comma-separated)" value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="React, TypeScript, CSS, REST API" />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? <Spinner className="w-4 h-4" /> : null}{job ? 'Save Changes' : 'Post Job'}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
