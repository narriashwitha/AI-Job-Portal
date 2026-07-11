import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Save, Upload, FileText, User, Building2, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, type Education, type Experience } from '../lib/supabase';
import { analyzeResume } from '../lib/resumeAnalyzer';
import { Button, Input, Textarea, Card, Badge, Spinner } from '../components/ui';

export default function Profile() {
  const { profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [headline, setHeadline] = useState(profile?.headline || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [company, setCompany] = useState(profile?.company || '');
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [skillInput, setSkillInput] = useState('');
  const [education, setEducation] = useState<Education[]>(profile?.education || []);
  const [experience, setExperience] = useState<Experience[]>(profile?.experience || []);
  const [resumeName, setResumeName] = useState(profile?.resume_name || '');
  const [resumeText, setResumeText] = useState(profile?.resume_text || '');
  const [resumeScore, setResumeScore] = useState(profile?.resume_score || 0);
  const [uploadingResume, setUploadingResume] = useState(false);

  if (!profile) return null;
  const isSeeker = profile.role === 'seeker';

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setSkillInput('');
    }
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const analysis = analyzeResume(text);
      setResumeText(text);
      setResumeScore(analysis.score);
      setResumeName(file.name);
      if (analysis.extractedSkills.length > 0) {
        const newSkills = [...skills];
        for (const s of analysis.extractedSkills) {
          if (!newSkills.includes(s)) newSkills.push(s);
        }
        setSkills(newSkills);
      }
      setUploadingResume(false);
    };
    reader.onerror = () => {
      setError('Failed to read file.');
      setUploadingResume(false);
    };
    reader.readAsText(file);
  };

  const addEducation = () => {
    setEducation([...education, { school: '', degree: '', field: '', start: '', end: '' }]);
  };
  const updateEducation = (i: number, field: keyof Education, value: string) => {
    const next = [...education];
    next[i] = { ...next[i], [field]: value };
    setEducation(next);
  };
  const removeEducation = (i: number) => setEducation(education.filter((_, idx) => idx !== i));

  const addExperience = () => {
    setExperience([...experience, { company: '', title: '', start: '', end: '', description: '' }]);
  };
  const updateExperience = (i: number, field: keyof Experience, value: string) => {
    const next = [...experience];
    next[i] = { ...next[i], [field]: value };
    setExperience(next);
  };
  const removeExperience = (i: number) => setExperience(experience.filter((_, idx) => idx !== i));

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);

    const updates = isSeeker
      ? {
          full_name: fullName, headline, phone, location, bio,
          skills, education, experience,
          resume_text: resumeText, resume_score: resumeScore, resume_name: resumeName,
        }
      : {
          full_name: fullName, phone, location, bio, company,
        };

    const { error } = await supabase.from('profiles').update(updates).eq('id', profile.id);
    setSaving(false);
    if (error) {
      setError(error.message);
    } else {
      setSaved(true);
      await refreshProfile();
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
          <p className="text-slate-500 mt-1">Keep your information up to date</p>
        </div>
        <Badge color={isSeeker ? 'blue' : 'purple'} className="capitalize">
          {isSeeker ? <><User className="w-3 h-3 mr-1" /> Job Seeker</> : <><Building2 className="w-3 h-3 mr-1" /> Recruiter</>}
        </Badge>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic info */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Basic Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555-000-0000" />
            <Input label={isSeeker ? "Professional Headline" : "Company Name"} value={isSeeker ? headline : company}
              onChange={(e) => isSeeker ? setHeadline(e.target.value) : setCompany(e.target.value)}
              placeholder={isSeeker ? "e.g. Senior Frontend Engineer" : "e.g. TechFlow Solutions"} />
            <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. San Francisco, CA" />
          </div>
          <div className="mt-4">
            <Textarea label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={4}
              placeholder={isSeeker ? "Tell employers about yourself, your experience, and what you are looking for..." : "Tell candidates about your company and what it is like to work there..."} />
          </div>
        </Card>

        {isSeeker && (
          <>
            {/* Skills */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Skills</h2>
              <div className="flex gap-2 mb-3">
                <Input value={skillInput} onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                  placeholder="Type a skill and press Enter (e.g. React)" />
                <Button type="button" variant="secondary" onClick={addSkill}><Plus className="w-4 h-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                    {s}
                    <button type="button" onClick={() => setSkills(skills.filter((x) => x !== s))} className="hover:text-blue-900">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
                {skills.length === 0 && <p className="text-sm text-slate-400">No skills added yet.</p>}
              </div>
            </Card>

            {/* Resume */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Resume</h2>
              <div className="flex items-center gap-4 p-4 border-2 border-dashed border-slate-300 rounded-xl">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  {resumeName ? (
                    <>
                      <p className="font-medium text-slate-900 truncate">{resumeName}</p>
                      <p className="text-sm text-slate-500">AI Score: <span className="font-semibold text-blue-600">{resumeScore}/100</span></p>
                    </>
                  ) : (
                    <>
                      <p className="font-medium text-slate-700">Upload your resume</p>
                      <p className="text-sm text-slate-500">Upload a .txt file for AI analysis</p>
                    </>
                  )}
                </div>
                <label className="cursor-pointer">
                  <input type="file" accept=".txt,text/plain" className="hidden" onChange={handleResumeUpload} disabled={uploadingResume} />
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer">
                    {uploadingResume ? <Spinner className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                    {resumeName ? 'Replace' : 'Upload'}
                  </span>
                </label>
              </div>
              <p className="text-xs text-slate-400 mt-2">Upload a plain text resume. The AI analyzer will extract skills, score it, and suggest improvements.</p>
            </Card>

            {/* Education */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900">Education</h2>
                <Button type="button" variant="outline" size="sm" onClick={addEducation}><Plus className="w-4 h-4" /> Add</Button>
              </div>
              <div className="space-y-4">
                {education.map((edu, i) => (
                  <div key={i} className="p-4 bg-slate-50 rounded-xl space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-sm font-semibold text-slate-500">Education #{i + 1}</span>
                      <button type="button" onClick={() => removeEducation(i)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <Input placeholder="School" value={edu.school} onChange={(e) => updateEducation(i, 'school', e.target.value)} />
                      <Input placeholder="Degree" value={edu.degree} onChange={(e) => updateEducation(i, 'degree', e.target.value)} />
                      <Input placeholder="Field of Study" value={edu.field} onChange={(e) => updateEducation(i, 'field', e.target.value)} />
                      <div className="grid grid-cols-2 gap-2">
                        <Input placeholder="Start" value={edu.start} onChange={(e) => updateEducation(i, 'start', e.target.value)} />
                        <Input placeholder="End" value={edu.end} onChange={(e) => updateEducation(i, 'end', e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
                {education.length === 0 && <p className="text-sm text-slate-400">No education entries yet.</p>}
              </div>
            </Card>

            {/* Experience */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900">Experience</h2>
                <Button type="button" variant="outline" size="sm" onClick={addExperience}><Plus className="w-4 h-4" /> Add</Button>
              </div>
              <div className="space-y-4">
                {experience.map((exp, i) => (
                  <div key={i} className="p-4 bg-slate-50 rounded-xl space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-sm font-semibold text-slate-500">Experience #{i + 1}</span>
                      <button type="button" onClick={() => removeExperience(i)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <Input placeholder="Company" value={exp.company} onChange={(e) => updateExperience(i, 'company', e.target.value)} />
                      <Input placeholder="Job Title" value={exp.title} onChange={(e) => updateExperience(i, 'title', e.target.value)} />
                      <Input placeholder="Start Date" value={exp.start} onChange={(e) => updateExperience(i, 'start', e.target.value)} />
                      <Input placeholder="End Date" value={exp.end} onChange={(e) => updateExperience(i, 'end', e.target.value)} />
                    </div>
                    <Textarea placeholder="Description of your role and achievements..." value={exp.description} onChange={(e) => updateExperience(i, 'description', e.target.value)} rows={2} />
                  </div>
                ))}
                {experience.length === 0 && <p className="text-sm text-slate-400">No experience entries yet.</p>}
              </div>
            </Card>
          </>
        )}

        {error && (
          <div className="flex items-start gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
          </div>
        )}

        <div className="flex items-center gap-3 sticky bottom-4 bg-white p-3 rounded-xl shadow-lg border border-slate-200">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? <><Spinner className="w-4 h-4" /> Saving...</> : <><Save className="w-4 h-4" /> Save Profile</>}
          </Button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
              <CheckCircle2 className="w-4 h-4" /> Saved successfully!
            </span>
          )}
          <Button type="button" variant="ghost" onClick={() => navigate('/dashboard')} className="ml-auto">Cancel</Button>
        </div>
      </form>
    </div>
  );
}
