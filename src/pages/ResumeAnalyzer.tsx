import { useState } from 'react';
import { FileText, Upload, Brain, CheckCircle2, AlertCircle, TrendingUp, Lightbulb, Sparkles, FileUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { analyzeResume, type ResumeAnalysis } from '../lib/resumeAnalyzer';
import { Button, Card, Badge, ProgressBar, Spinner } from '../components/ui';

export default function ResumeAnalyzer() {
  const { profile, refreshProfile } = useAuth();
  const [text, setText] = useState(profile?.resume_text || '');
  const [fileName, setFileName] = useState(profile?.resume_name || '');
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(
    profile?.resume_text ? analyzeResume(profile.resume_text) : null,
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      setText(content);
      setFileName(file.name);
      setAnalysis(analyzeResume(content));
      setUploading(false);
    };
    reader.readAsText(file);
  };

  const handleAnalyze = () => {
    if (text.trim().length < 20) return;
    setAnalysis(analyzeResume(text));
  };

  const handleSave = async () => {
    if (!profile || !analysis) return;
    setSaving(true);
    const newSkills = [...profile.skills];
    for (const s of analysis.extractedSkills) {
      if (!newSkills.includes(s)) newSkills.push(s);
    }
    await supabase
      .from('profiles')
      .update({
        resume_text: text,
        resume_score: analysis.score,
        resume_name: fileName,
        skills: newSkills,
      })
      .eq('id', profile.id);
    await refreshProfile();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-6 h-6 text-blue-600" />
          <h1 className="text-3xl font-bold text-slate-900">AI Resume Analyzer</h1>
        </div>
        <p className="text-slate-500">Upload your resume to get an AI-powered analysis, skill extraction, and improvement suggestions.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input */}
        <div className="space-y-4">
          <Card className="p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Upload Resume</h2>
            <label className="block">
              <div className="flex items-center gap-4 p-6 border-2 border-dashed border-slate-300 rounded-xl hover:border-blue-400 transition-colors cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                  {uploading ? <Spinner className="w-6 h-6" /> : <FileUp className="w-6 h-6 text-blue-600" />}
                </div>
                <div>
                  <p className="font-medium text-slate-900">{fileName || 'Click to upload a .txt file'}</p>
                  <p className="text-sm text-slate-500">Plain text resume for analysis</p>
                </div>
              </div>
              <input type="file" accept=".txt,text/plain" className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
          </Card>

          <Card className="p-6">
            <h2 className="font-semibold text-slate-900 mb-2">Or paste resume text</h2>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={12}
              placeholder="Paste your resume content here..."
              className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
            <div className="flex gap-2 mt-3">
              <Button onClick={handleAnalyze} disabled={text.trim().length < 20}>
                <Sparkles className="w-4 h-4" /> Analyze Resume
              </Button>
              {analysis && (
                <Button variant="outline" onClick={handleSave} disabled={saving}>
                  {saving ? <Spinner className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Save to Profile'}
                </Button>
              )}
              {saved && <span className="inline-flex items-center gap-1.5 text-sm text-emerald-600 font-medium self-center"><CheckCircle2 className="w-4 h-4" /> Saved!</span>}
            </div>
          </Card>
        </div>

        {/* Analysis results */}
        <div>
          {analysis ? (
            <div className="space-y-4">
              {/* Score */}
              <Card className="p-6 text-center bg-gradient-to-br from-blue-50 to-white">
                <div className="text-5xl font-bold text-blue-600 mb-1">{analysis.score}</div>
                <div className="text-sm text-slate-500 mb-3">Resume Score out of 100</div>
                <ProgressBar value={analysis.score} className="max-w-xs mx-auto" />
                <p className="text-sm text-slate-600 mt-3 max-w-sm mx-auto">{analysis.summary}</p>
              </Card>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3">
                <Card className="p-4 text-center">
                  <div className="text-2xl font-bold text-slate-900">{analysis.wordCount}</div>
                  <div className="text-xs text-slate-500">Words</div>
                </Card>
                <Card className="p-4 text-center">
                  <div className="text-2xl font-bold text-slate-900">{analysis.extractedSkills.length}</div>
                  <div className="text-xs text-slate-500">Skills Found</div>
                </Card>
                <Card className="p-4 text-center">
                  <div className={`text-2xl font-bold ${analysis.hasQuantifiedAchievements ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {analysis.hasQuantifiedAchievements ? 'Yes' : 'No'}
                  </div>
                  <div className="text-xs text-slate-500">Quantified</div>
                </Card>
              </div>

              {/* Extracted skills */}
              <Card className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold text-slate-900">Extracted Skills</h3>
                </div>
                {analysis.extractedSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {analysis.extractedSkills.map((s) => <Badge key={s} color="blue">{s}</Badge>)}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">No recognized skills found. Add specific technical skills to your resume.</p>
                )}
              </Card>

              {/* Missing sections */}
              {analysis.missingSections.length > 0 && (
                <Card className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                    <h3 className="font-semibold text-slate-900">Missing Sections</h3>
                  </div>
                  <ul className="space-y-1.5">
                    {analysis.missingSections.map((s) => (
                      <li key={s} className="text-sm text-slate-600 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> {s}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Suggestions */}
              <Card className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                  <h3 className="font-semibold text-slate-900">AI Suggestions</h3>
                </div>
                <ul className="space-y-2.5">
                  {analysis.suggestions.map((s, i) => (
                    <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {s}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          ) : (
            <Card className="p-12 text-center h-full flex flex-col items-center justify-center">
              <FileText className="w-16 h-16 text-slate-200 mb-4" />
              <h3 className="font-semibold text-slate-900 text-lg">No analysis yet</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-xs">Upload or paste your resume, then click "Analyze Resume" to get your AI-powered feedback.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
