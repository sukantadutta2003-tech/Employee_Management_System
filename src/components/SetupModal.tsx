'use client';

import { X, Database, Sparkles, Terminal, CheckCircle2 } from 'lucide-react';

interface SetupModalProps {
  open: boolean;
  onClose: () => void;
  supabaseConnected: boolean;
  aiProvider: 'gemini' | 'groq' | null;
}

export function SetupModal({
  open,
  onClose,
  supabaseConnected,
  aiProvider,
}: SetupModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Quick Setup: Supabase + Free AI API
            </h2>
            <p className="text-xs text-slate-500">
              Takes ~3 minutes for live persistence and live AI coaching
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close setup guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6 text-sm text-slate-700">
          {/* Status summary */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className={`rounded-xl border p-3.5 ${
                supabaseConnected
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-amber-200 bg-amber-50/70'
              }`}
            >
              <div className="flex items-center gap-2 font-medium text-slate-900">
                <Database className="h-4 w-4 text-sky-600" />
                Supabase Database
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {supabaseConnected
                  ? 'Connected — reads & writes persist directly to your Supabase Postgres tables.'
                  : 'Currently in Local Preview mode (browser storage). Add your keys below for real Supabase persistence.'}
              </p>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                aiProvider
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-amber-200 bg-amber-50/70'
              }`}
            >
              <div className="flex items-center gap-2 font-medium text-slate-900">
                <Sparkles className="h-4 w-4 text-sky-600" />
                Free AI API
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {aiProvider
                  ? `Configured using ${aiProvider === 'gemini' ? 'Google Gemini' : 'Groq'}.`
                  : 'Not configured yet. Add GEMINI_API_KEY or GROQ_API_KEY to .env.local.'}
              </p>
            </div>
          </div>

          {/* Step 1: Supabase */}
          <div className="space-y-2">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-600 text-xs text-white">
                1
              </span>
              Create a free Supabase project & run schema.sql
            </h3>
            <ol className="list-inside list-decimal space-y-1.5 pl-1 text-xs leading-relaxed text-slate-600">
              <li>
                Go to <span className="font-mono text-slate-800">supabase.com</span> and create a new free project.
              </li>
              <li>
                In the left sidebar, open <strong>SQL Editor</strong> → <strong>New Query</strong>.
              </li>
              <li>
                Copy the entire contents of <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">supabase/schema.sql</code> from this repo and click <strong>Run</strong>. This creates the <code className="font-mono">employees</code> (20 rows) and <code className="font-mono">reviews</code> tables with realistic seed data.
              </li>
              <li>
                Open <strong>Project Settings → Data API / API Keys</strong> and copy your <strong>Project URL</strong> and <strong>anon public key</strong>.
              </li>
            </ol>
          </div>

          {/* Step 2: Free AI key */}
          <div className="space-y-2">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-600 text-xs text-white">
                2
              </span>
              Get a free AI API key (no credit card required)
            </h3>
            <ul className="list-inside list-disc space-y-1.5 pl-1 text-xs leading-relaxed text-slate-600">
              <li>
                <strong>Option A (Recommended):</strong> Visit <span className="font-mono text-slate-800">aistudio.google.com/apikey</span> → Create API Key → copy as <code className="font-mono">GEMINI_API_KEY</code>.
              </li>
              <li>
                <strong>Option B:</strong> Visit <span className="font-mono text-slate-800">console.groq.com/keys</span> → Create API Key → copy as <code className="font-mono">GROQ_API_KEY</code>.
              </li>
            </ul>
          </div>

          {/* Step 3: .env.local */}
          <div className="space-y-2">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-600 text-xs text-white">
                3
              </span>
              Add keys to <code className="font-mono text-xs">.env.local</code> & Vercel
            </h3>
            <div className="rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-100">
              <div className="mb-2 flex items-center gap-1.5 text-slate-400">
                <Terminal className="h-3.5 w-3.5" />
                .env.local
              </div>
              <pre className="overflow-x-auto leading-relaxed">{`NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
GEMINI_API_KEY=AIzaSy...`}</pre>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              When deploying to Vercel, paste these exact 3 environment variables in Vercel Project Settings → Environment Variables.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
