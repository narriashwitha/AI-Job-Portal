import { useState, useMemo } from 'react';
import { Sparkles, Brain, Lightbulb, ChevronDown, ChevronUp, Briefcase, Target, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { generateInterviewPrep, type InterviewPrepResult } from '../lib/interviewAssistant';
import { Button, Card, Badge, Input, Select, Spinner } from '../components/ui';

export default function InterviewAssistant() {
  const { profile } = useAuth();
  const [jobTitle, setJobTitle] = useState('');
  const [category, setCategory] = useState('Engineering');
  const [skillsText, setSkillsText] = useState(profile?.skills?.join(', ') || '');
  const [result, setResult] = useState<InterviewPrepResult | null>(null);
  const [expandedQ, setExpandedQ] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const skills = useMemo(() => skillsText.split(',').map((s) => s.trim()).filter(Boolean), [skillsText]);

  const handleGenerate = async () => {
    if (!jobTitle.trim()) return;
    setLoading(true);
    setResult(null);
    // Simulate AI processing for UX
    await new Promise((r) => setTimeout(r, 600));
    const prep = generateInterviewPrep(jobTitle.trim(), category, skills);
    setResult(prep);
    setLoading(false);
  };

  const categoryColors: Record<string, 'blue' | 'green' | 'amber' | 'purple'> = {
    technical: 'blue',
    behavioral: 'green',
    'role-specific': 'purple',
    experience: 'amber',
  };
  const difficultyColors: Record<string, 'green' | 'amber' | 'red'> = {
    easy: 'green',
    medium: 'amber',
    hard: 'red',
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-6 h-6 text-blue-600" />
          <h1 className="text-3xl font-bold text-slate-900">AI Interview Prep Assistant</h1>
        </div>
        <p className="text-slate-500">Generate tailored interview questions and preparation tips based on your target role.</p>
      </div>

      {/* Input */}
      <Card className="p-6 mb-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <Input label="Target Job Title" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Senior Frontend Engineer" />
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>Engineering</option>
            <option>Design</option>
            <option>Product</option>
            <option>Data</option>
            <option>Marketing</option>
          </Select>
          <Input label="Your Skills (comma-separated)" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="React, TypeScript, CSS" />
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Button onClick={handleGenerate} disabled={!jobTitle.trim() || loading} size="lg">
            {loading ? <><Spinner className="w-4 h-4" /> Generating...</> : <><Brain className="w-5 h-5" /> Generate Interview Prep</>}
          </Button>
          {result && <span className="text-sm text-slate-500">{result.questions.length} questions generated</span>}
        </div>
      </Card>

      {loading && (
        <Card className="p-12 text-center">
          <div className="inline-flex w-16 h-16 rounded-full bg-blue-50 items-center justify-center mb-4">
            <Brain className="w-8 h-8 text-blue-600 animate-pulse" />
          </div>
          <p className="text-slate-600 font-medium">Analyzing role and generating questions...</p>
        </Card>
      )}

      {result && !loading && (
        <div className="space-y-6">
          {/* Overview */}
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-white">
            <div className="flex items-start gap-3">
              <Target className="w-6 h-6 text-blue-600 shrink-0 mt-1" />
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">Role Overview</h2>
                <p className="text-sm text-slate-700 leading-relaxed">{result.roleOverview}</p>
              </div>
            </div>
          </Card>

          {/* Prep tips */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h2 className="font-semibold text-slate-900">Preparation Tips</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {result.preparationTips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2 p-3 bg-slate-50 rounded-lg">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                  <span className="text-sm text-slate-700">{tip}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Questions */}
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-4">Practice Questions</h2>
            <div className="space-y-3">
              {result.questions.map((q, i) => (
                <Card key={i} className="overflow-hidden">
                  <button
                    onClick={() => setExpandedQ(expandedQ === i ? null : i)}
                    className="w-full p-5 text-left flex items-start justify-between gap-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <span className="shrink-0 w-7 h-7 rounded-lg bg-blue-100 text-blue-700 text-sm font-bold flex items-center justify-center">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900">{q.question}</p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          <Badge color={categoryColors[q.category]} className="capitalize">{q.category}</Badge>
                          <Badge color={difficultyColors[q.difficulty]} className="capitalize">{q.difficulty}</Badge>
                        </div>
                      </div>
                    </div>
                    {expandedQ === i ? <ChevronUp className="w-5 h-5 text-slate-400 shrink-0 mt-1" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0 mt-1" />}
                  </button>
                  {expandedQ === i && (
                    <div className="px-5 pb-5 pl-15">
                      <div className="ml-10 p-4 bg-amber-50 rounded-lg border-l-4 border-amber-400">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Lightbulb className="w-4 h-4 text-amber-600" />
                          <span className="text-xs font-semibold text-amber-800 uppercase tracking-wide">Tip</span>
                        </div>
                        <p className="text-sm text-slate-700">{q.tips}</p>
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="p-4 text-center">
              <Briefcase className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <div className="text-xl font-bold text-slate-900">{result.questions.filter((q) => q.category === 'technical').length}</div>
              <div className="text-xs text-slate-500">Technical</div>
            </Card>
            <Card className="p-4 text-center">
              <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <div className="text-xl font-bold text-slate-900">{result.questions.filter((q) => q.category === 'role-specific').length}</div>
              <div className="text-xs text-slate-500">Role-Specific</div>
            </Card>
            <Card className="p-4 text-center">
              <Zap className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <div className="text-xl font-bold text-slate-900">{result.questions.filter((q) => q.category === 'behavioral').length}</div>
              <div className="text-xs text-slate-500">Behavioral</div>
            </Card>
          </div>
        </div>
      )}

      {!result && !loading && (
        <Card className="p-12 text-center">
          <Brain className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <h3 className="font-semibold text-slate-900 text-lg">Ready when you are</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">Enter your target job title above and generate a personalized interview prep plan.</p>
        </Card>
      )}
    </div>
  );
}
