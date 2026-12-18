'use client';

import { useState } from 'react';
import {
  Snowflake,
  ShieldCheck,
  UserCheck,
  ArrowRight,
  Database,
  Sparkles,
  Settings2,
} from 'lucide-react';
import { Employee, SessionUser } from '@/types/crystal';
import { HARDCODED_MANAGER, employeeToSessionUser } from '@/lib/seed-data';

interface LoginViewProps {
  employees: Employee[];
  supabaseConnected: boolean;
  aiProvider: 'gemini' | 'groq' | null;
  onLogin: (user: SessionUser) => void;
  onOpenSetup: () => void;
}

const FEATURED_EMPLOYEE_IDS = ['emp-01', 'emp-07', 'emp-02', 'emp-03'];

export function LoginView({
  employees,
  supabaseConnected,
  aiProvider,
  onLogin,
  onOpenSetup,
}: LoginViewProps) {
  const [selectedEmpId, setSelectedEmpId] = useState<string>(
    employees[0]?.id ?? 'emp-01'
  );

  const featuredEmployees = FEATURED_EMPLOYEE_IDS.map((id) =>
    employees.find((e) => e.id === id)
  ).filter((e): e is Employee => Boolean(e));

  const handleEmployeeSelectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = employees.find((emp) => emp.id === selectedEmpId);
    if (target) onLogin(employeeToSessionUser(target));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50/70 via-slate-50 to-slate-100 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Top bar */}
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-sky-400 shadow-sm">
              <Snowflake className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  Crystal People
                </h1>
                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                  Lite
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Crystal Group · Cold Chain Operations Check-Ins
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                supabaseConnected
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              {supabaseConnected ? 'Supabase Live' : 'Local Preview Mode'}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                aiProvider
                  ? 'border-sky-200 bg-sky-50 text-sky-700'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {aiProvider
                ? `AI: ${aiProvider === 'gemini' ? 'Gemini' : 'Groq'}`
                : 'AI Key Needed'}
            </span>
            <button
              type="button"
              onClick={onOpenSetup}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Settings2 className="h-3.5 w-3.5" />
              Setup Guide
            </button>
          </div>
        </header>

        {/* Hero intro */}
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Monthly Performance Check-Ins for Your 20-Person Team
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Choose a hardcoded demo account below to test either role immediately. Managers score team members across Output Quality, Attendance, and Teamwork with AI coaching; employees review their feedback timeline and AI growth plan.
          </p>
        </div>

        {/* Two role cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Manager Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-400" />
                Manager Role
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                {HARDCODED_MANAGER.name}
              </h3>
              <p className="text-sm text-slate-500">{HARDCODED_MANAGER.title}</p>
              <p className="mt-1 font-mono text-xs text-slate-400">
                {HARDCODED_MANAGER.email}
              </p>

              <ul className="mt-5 space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-500" />
                  Score all 20 team members monthly (1–5) across 3 dimensions
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-500" />
                  Use <strong>AI Review Coach</strong> to verify score-to-note alignment and refine feedback
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-500" />
                  Generate a <strong>Team Pulse Brief</strong> to spot shift risks & 1:1 follow-ups
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onLogin(HARDCODED_MANAGER)}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Sign in as Manager
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Employee Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
                <UserCheck className="h-3.5 w-3.5 text-sky-600" />
                Employee Role (20 Team Members)
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                Quick Sign In as an Employee
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Pick a featured profile (including Devraj Singh to see multi-month turnaround coaching) or choose any of the 20 employees.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {featuredEmployees.map((emp) => (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => onLogin(employeeToSessionUser(emp))}
                    className="group flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-sky-300 hover:bg-sky-50/60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white font-mono text-xs font-bold text-slate-700 shadow-2xs ring-1 ring-slate-200">
                        {emp.avatar_initials}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-slate-900">
                          {emp.name}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {emp.role_title}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-sky-600" />
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleEmployeeSelectSubmit}
              className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center"
            >
              <label htmlFor="employee-login-select" className="sr-only">
                Select any employee
              </label>
              <select
                id="employee-login-select"
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-sky-500 focus:outline-none"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} — {emp.role_title} ({emp.department})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"
              >
                Enter Timeline
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
