import { useEffect, useMemo, useState } from 'react';
import { Search, Filter, X, Briefcase } from 'lucide-react';
import { supabase, type Job } from '../lib/supabase';
import JobCard from '../components/JobCard';
import { Select, Button, Spinner, Card } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { recommendJobs } from '../lib/jobRecommender';

export default function Jobs() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) console.error(error);
        setJobs(data || []);
        setLoading(false);
      });
  }, []);

  const recommendations = useMemo(() => {
    if (profile?.role === 'seeker' && profile.skills.length > 0) {
      return recommendJobs(jobs, profile);
    }
    return null;
  }, [profile, jobs]);

  const filtered = useMemo(() => {
    let result = [...jobs];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q) ||
          j.skills_required.some((s) => s.toLowerCase().includes(q)),
      );
    }
    if (location.trim()) {
      const loc = location.toLowerCase();
      result = result.filter((j) => j.location.toLowerCase().includes(loc));
    }
    if (type) result = result.filter((j) => j.type === type);
    if (category) result = result.filter((j) => j.category === category);

    if (sortBy === 'recent') {
      result.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    } else if (sortBy === 'salary') {
      result.sort((a, b) => (b.salary_max || 0) - (a.salary_max || 0));
    } else if (sortBy === 'match' && recommendations) {
      const scoreMap = new Map(recommendations.map((r) => [r.job.id, r.score]));
      result.sort((a, b) => (scoreMap.get(b.id) || 0) - (scoreMap.get(a.id) || 0));
    }
    return result;
  }, [jobs, search, location, type, category, sortBy, recommendations]);

  const categories = useMemo(() => [...new Set(jobs.map((j) => j.category).filter(Boolean))], [jobs]);
  const locations = useMemo(() => [...new Set(jobs.map((j) => j.location).filter(Boolean))], [jobs]);

  const clearFilters = () => {
    setSearch('');
    setLocation('');
    setType('');
    setCategory('');
    setSortBy('recent');
  };

  const hasFilters = search || location || type || category;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Browse Jobs</h1>
        <p className="text-slate-500 mt-1">{filtered.length} opportunities available</p>
      </div>

      {/* Search bar */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, company, or skill..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
          <div className="flex gap-3">
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="min-w-[140px]">
              <option value="recent">Most Recent</option>
              <option value="salary">Highest Salary</option>
              {recommendations && <option value="match">Best Match</option>}
            </Select>
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="whitespace-nowrap">
              <Filter className="w-4 h-4" /> Filters
            </Button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-slate-200 grid sm:grid-cols-3 gap-3">
            <Select label="Location" value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">All Locations</option>
              {locations.map((l) => <option key={l} value={l}>{l}</option>)}
            </Select>
            <Select label="Job Type" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">All Types</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </Select>
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
        )}

        {hasFilters && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs text-slate-500">Active filters:</span>
            {search && <FilterTag label={search} onClear={() => setSearch('')} />}
            {location && <FilterTag label={location} onClear={() => setLocation('')} />}
            {type && <FilterTag label={type} onClear={() => setType('')} />}
            {category && <FilterTag label={category} onClear={() => setCategory('')} />}
            <button onClick={clearFilters} className="text-xs text-blue-600 font-medium hover:underline ml-1">Clear all</button>
          </div>
        )}
      </Card>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner className="w-8 h-8" /></div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="font-semibold text-slate-900">No jobs found</h3>
          <p className="text-slate-500 text-sm mt-1">Try adjusting your search or filters.</p>
          {hasFilters && <Button variant="outline" size="sm" className="mt-4" onClick={clearFilters}>Clear filters</Button>}
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((job) => {
            const rec = recommendations?.find((r) => r.job.id === job.id);
            return <JobCard key={job.id} job={job} matchScore={rec?.score} />;
          })}
        </div>
      )}
    </div>
  );
}

function FilterTag({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium capitalize">
      {label}
      <button onClick={onClear} className="hover:text-blue-900"><X className="w-3 h-3" /></button>
    </span>
  );
}
