'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Snowflake,
  Database,
  Sparkles,
  LogOut,
  AlertCircle,
} from 'lucide-react';
import {
  AttendanceInput,
  AttendanceLog,
  Employee,
  Review,
  ReviewInput,
  SessionUser,
} from '@/types/crystal';
import { SEED_EMPLOYEES } from '@/lib/seed-data';
import {
  bulkMarkAttendance,
  fetchAttendanceLogs,
  fetchEmployees,
  fetchReviews,
  upsertAttendanceLog,
  upsertReview,
} from '@/lib/supabase';
import { LoginView } from '@/components/LoginView';
import { ManagerDashboard } from '@/components/ManagerDashboard';
import { EmployeeDashboard } from '@/components/EmployeeDashboard';

const SESSION_KEY = 'crystal_people_session_v1';

export default function HomePage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [employees, setEmployees] = useState<Employee[]>(SEED_EMPLOYEES);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);
  const [attendanceTableMissing, setAttendanceTableMissing] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [dataWarning, setDataWarning] = useState<string | null>(null);

  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [aiProvider, setAiProvider] = useState<'gemini' | 'groq' | null>(null);

  // Restore session & inspect server config
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SESSION_KEY);
      if (saved) {
        setUser(JSON.parse(saved) as SessionUser);
      }
    } catch {
      // ignore invalid session json
    } finally {
      setHydrated(true);
    }

    fetch('/api/health')
      .then((r) => r.json())
      .then((data: { supabaseConfigured: boolean; aiProvider: 'gemini' | 'groq' | null }) => {
        setSupabaseConnected(Boolean(data.supabaseConfigured));
        setAiProvider(data.aiProvider ?? null);
      })
      .catch(() => {
        // ignore health check network error
      });
  }, []);

  const loadAppData = useCallback(async (activeUser: SessionUser | null) => {
    setLoadingData(true);
    try {
      const empId = activeUser?.role === 'employee' ? activeUser.id : undefined;
      const [empRes, revRes, attRes] = await Promise.all([
        fetchEmployees(),
        fetchReviews(empId),
        fetchAttendanceLogs(empId),
      ]);
      setEmployees(empRes.employees);
      setReviews(revRes.reviews);
      setAttendanceLogs(attRes.logs);
      setAttendanceTableMissing(Boolean(attRes.tableMissing));
      setSupabaseConnected(revRes.source === 'supabase');
      setDataWarning(empRes.warning ?? revRes.warning ?? null);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    loadAppData(user);
  }, [hydrated, user, loadAppData]);

  const handleLogin = (nextUser: SessionUser) => {
    setUser(nextUser);
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    setUser(null);
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleSaveReview = async (input: ReviewInput) => {
    const { review, source } = await upsertReview(input);
    setSupabaseConnected(source === 'supabase');
    setReviews((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.employee_id === review.employee_id &&
          r.review_month === review.review_month
      );
      if (idx >= 0) {
        return prev.map((r, i) => (i === idx ? review : r));
      }
      return [review, ...prev];
    });
  };

  const handleMarkAttendance = async (input: AttendanceInput) => {
    const { log, tableMissing } = await upsertAttendanceLog(input);
    setAttendanceTableMissing(Boolean(tableMissing));
    setAttendanceLogs((prev) => {
      const idx = prev.findIndex(
        (l) =>
          l.employee_id === log.employee_id &&
          l.attendance_date === log.attendance_date
      );
      if (idx >= 0) {
        return prev.map((l, i) => (i === idx ? log : l));
      }
      return [log, ...prev];
    });
  };

  const handleBulkMarkAttendance = async (inputs: AttendanceInput[]) => {
    const { logs, tableMissing } = await bulkMarkAttendance(inputs);
    setAttendanceTableMissing(Boolean(tableMissing));
    setAttendanceLogs((prev) => {
      const map = new Map(
        prev.map((l) => [`${l.employee_id}__${l.attendance_date}`, l])
      );
      for (const log of logs) {
        map.set(`${log.employee_id}__${log.attendance_date}`, log);
      }
      return Array.from(map.values()).sort((a, b) =>
        b.attendance_date.localeCompare(a.attendance_date)
      );
    });
  };

  if (!hydrated) {
    return null;
  }

  return (
    <>
      {!user ? (
        <LoginView
          employees={employees}
          supabaseConnected={supabaseConnected}
          aiProvider={aiProvider}
          onLogin={handleLogin}
        />
      ) : (
        <div className="min-h-screen bg-slate-50">
          {/* App Navbar */}
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sky-400">
                  <Snowflake className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      Crystal People
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold capitalize text-slate-700">
                      {user.role} View
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Signed in as <strong className="text-slate-700">{user.name}</strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                    supabaseConnected
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  <Database className="h-3 w-3" />
                  {supabaseConnected ? 'Supabase Live' : 'Local Preview'}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                    aiProvider
                      ? 'border-sky-200 bg-sky-50 text-sky-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {aiProvider
                    ? `AI: ${aiProvider === 'gemini' ? 'Gemini' : 'Groq'}`
                    : 'AI Key Needed'}
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Switch User
                </button>
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {!supabaseConnected && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  <strong>Local Preview Mode:</strong> Reviews are temporarily saved in browser storage until Supabase environment variables are configured.
                </span>
              </div>
            )}

            {dataWarning && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                {dataWarning}
              </div>
            )}

            {attendanceTableMissing && (
              <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                <strong>Daily Attendance using browser storage:</strong> Run the updated <code className="font-mono">supabase/schema.sql</code> in Supabase SQL Editor to persist <code className="font-mono">attendance_logs</code> in Postgres.
              </div>
            )}

            {user.role === 'manager' ? (
              <ManagerDashboard
                manager={user}
                employees={employees}
                reviews={reviews}
                attendanceLogs={attendanceLogs}
                loading={loadingData}
                onSaveReview={handleSaveReview}
                onMarkAttendance={handleMarkAttendance}
                onBulkMarkAttendance={handleBulkMarkAttendance}
              />
            ) : (
              <EmployeeDashboard
                user={user}
                reviews={reviews}
                attendanceLogs={attendanceLogs}
                loading={loadingData}
              />
            )}
          </main>
        </div>
      )}
    </>
  );
}
