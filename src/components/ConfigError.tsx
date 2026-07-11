import { AlertTriangle, Settings, ExternalLink } from 'lucide-react';

export default function ConfigError() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="max-w-lg w-full">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="w-7 h-7 text-amber-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Configuration Required</h1>
          <p className="text-slate-600 mb-6">
            This app needs a Supabase backend to work. The environment variables are missing.
            Follow the steps below to get it running.
          </p>

          <div className="text-left bg-slate-50 rounded-xl p-5 space-y-4">
            <div>
              <p className="font-semibold text-slate-900 mb-1.5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">1</span>
                Install dependencies
              </p>
              <p className="text-sm text-slate-600 ml-8">Run this in your terminal inside the project folder:</p>
              <pre className="mt-1.5 ml-8 bg-slate-900 text-slate-100 rounded-lg p-3 text-sm font-mono overflow-x-auto">npm install</pre>
            </div>

            <div>
              <p className="font-semibold text-slate-900 mb-1.5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">2</span>
                Create a Supabase project
              </p>
              <p className="text-sm text-slate-600 ml-8">
                Go to{' '}
                <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 font-medium hover:underline inline-flex items-center gap-0.5">
                  supabase.com <ExternalLink className="w-3 h-3" />
                </a>{' '}
                and create a free project.
              </p>
            </div>

            <div>
              <p className="font-semibold text-slate-900 mb-1.5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">3</span>
                Add environment variables
              </p>
              <p className="text-sm text-slate-600 ml-8">
                Copy <code className="bg-slate-200 px-1.5 py-0.5 rounded text-sm">.env.example</code> to <code className="bg-slate-200 px-1.5 py-0.5 rounded text-sm">.env</code> and fill in your Project URL and anon key (found in Supabase Dashboard &gt; Settings &gt; API):
              </p>
              <pre className="mt-1.5 ml-8 bg-slate-900 text-slate-100 rounded-lg p-3 text-sm font-mono overflow-x-auto">VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key</pre>
            </div>

            <div>
              <p className="font-semibold text-slate-900 mb-1.5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">4</span>
                Run the database migration
              </p>
              <p className="text-sm text-slate-600 ml-8">
                In the Supabase Dashboard SQL Editor, run the SQL from <code className="bg-slate-200 px-1.5 py-0.5 rounded text-sm">supabase/migrations/</code> to create the tables.
              </p>
            </div>

            <div>
              <p className="font-semibold text-slate-900 mb-1.5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">5</span>
                Start the dev server
              </p>
              <pre className="mt-1.5 ml-8 bg-slate-900 text-slate-100 rounded-lg p-3 text-sm font-mono overflow-x-auto">npm run dev</pre>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-slate-400">
            <Settings className="w-4 h-4" />
            After saving your .env file, restart the dev server.
          </div>
        </div>
      </div>
    </div>
  );
}
