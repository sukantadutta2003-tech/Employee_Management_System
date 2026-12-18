'use client';

import { useMemo, useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  Calendar,
  Award,
  CheckCircle2,
  Target,
  MessageSquareQuote,
  Loader2,
  AlertCircle,
  CalendarCheck2,
} from 'lucide-react';
import {
  AiEmployeeGrowthResult,
  AttendanceLog,
  Review,
  SessionUser,
} from '@/types/crystal';
import {
  ScorePill,
  formatMonthLabel,
  formatTimestamp,
  getScoreTone,
} from '@/components/ScoreBadge';
import {
  getTodayIsoDate,
  summarizeMonthlyAttendance,
} from '@/lib/attendance';

interface EmployeeDashboardProps {
  user: SessionUser;
  reviews: Review[];
  attendanceLogs: AttendanceLog[];
  loading: boolean;
}

const DIMENSIONS: Array<{
  key: 'output_quality' | 'attendance' | 'teamwork';
  label: string;
}> = [
  { key: 'output_quality', label: 'Output Quality' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'teamwork', label: 'Teamwork' },
];

export function EmployeeDashboard({
  user,
  reviews,
  attendanceLogs,
  loading,
}: EmployeeDashboardProps) {
  const [growthDigest, setGrowthDigest] =
    useState<AiEmployeeGrowthResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const sortedDesc = useMemo(
    () =>
      [...reviews].sort(
        (a, b) =>
          b.review_month.localeCompare(a.review_month) ||
          b.created_at.localeCompare(a.created_at)
      ),
    [reviews]
  );

  const sortedAsc = useMemo(() => [...sortedDesc].reverse(), [sortedDesc]);

  const stats = useMemo(() => {
    if (sortedDesc.length === 0) {
      return { avg: 0, latest: 0, delta: null as number | null };
    }
    const avg =
      sortedDesc.reduce((sum, r) => sum + r.overall_score, 0) /
      sortedDesc.length;
    const latest = sortedDesc[0].overall_score;
    const delta =
      sortedDesc.length >= 2
        ? Number((sortedDesc[0].overall_score - sortedDesc[1].overall_score).toFixed(2))
        : null;
    return { avg, latest, delta };
  }, [sortedDesc]);

  const handleGenerateGrowth = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'employee-growth',
          employeeName: user.name,
          roleTitle: user.title,
          reviews: sortedAsc,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not generate AI growth digest.');
      }
      setGrowthDigest(json as AiEmployeeGrowthResult);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Failed to generate AI digest.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const currentMonth = getTodayIsoDate().slice(0, 7);
  const [selectedAttendanceMonth, setSelectedAttendanceMonth] =
    useState<string>(currentMonth);

  const attendanceMonths = useMemo(() => {
    const months = [currentMonth, '2026-11', '2026-10'];
    return Array.from(new Set(months));
  }, [currentMonth]);

  const monthAttendanceSummaries = useMemo(
    () =>
      attendanceMonths.map((month) => ({
        month,
        summary: summarizeMonthlyAttendance(attendanceLogs, user.id, month),
      })),
    [attendanceMonths, attendanceLogs, user.id]
  );

  const activeAttendanceSummary = useMemo(
    () =>
      summarizeMonthlyAttendance(
        attendanceLogs,
        user.id,
        selectedAttendanceMonth
      ),
    [attendanceLogs, user.id, selectedAttendanceMonth]
  );

  const selectedMonthLogs = useMemo(
    () =>
      attendanceLogs
        .filter((l) => l.attendance_date.startsWith(`${selectedAttendanceMonth}-`))
        .sort((a, b) => b.attendance_date.localeCompare(a.attendance_date)),
    [attendanceLogs, selectedAttendanceMonth]
  );

  // SVG trendline coordinates
  const chartPoints = useMemo(() => {
    if (sortedAsc.length < 2) return '';
    const width = 340;
    const height = 96;
    const padX = 16;
    const padY = 12;
    return sortedAsc
      .map((r, idx) => {
        const x =
          padX +
          (idx / (sortedAsc.length - 1)) * (width - padX * 2);
        const y =
          height - padY - ((r.overall_score - 1) / 4) * (height - padY * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [sortedAsc]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-sky-600" />
        Loading your performance timeline...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Employee Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-600 font-mono text-lg font-bold text-white shadow-xs">
                {user.avatar_initials}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
                <p className="text-sm text-slate-600">
                  {user.title} · <span className="text-slate-500">{user.department}</span>
                </p>
                <p className="mt-0.5 font-mono text-xs text-slate-400">
                  {user.email}
                </p>
              </div>
            </div>

            {sortedDesc.length > 0 && (
              <div className="text-right">
                <div className="text-xs font-medium text-slate-500">
                  Latest Check-In
                </div>
                <div className="mt-1 flex items-center justify-end gap-2">
                  <ScorePill score={stats.latest} />
                  {stats.delta !== null && (
                    <span
                      className={`font-mono text-xs font-semibold ${
                        stats.delta >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {stats.delta >= 0 ? `+${stats.delta.toFixed(1)}` : stats.delta.toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
            <div>
              <div className="text-xs text-slate-500">Check-Ins Logged</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-slate-900">
                {sortedDesc.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Average Score</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-slate-900">
                {sortedDesc.length > 0 ? stats.avg.toFixed(2) : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Latest Period</div>
              <div className="mt-0.5 text-base font-semibold text-slate-900">
                {sortedDesc[0]
                  ? formatMonthLabel(sortedDesc[0].review_month)
                  : 'Pending'}
              </div>
            </div>
          </div>
        </div>

        {/* Trajectory Sparkline Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <TrendingUp className="h-4 w-4 text-sky-600" />
              Score Momentum
            </div>
            <span className="text-xs text-slate-400">Scale 1.0 – 5.0</span>
          </div>

          {sortedAsc.length >= 2 ? (
            <div className="mt-3">
              <svg
                viewBox="0 0 340 96"
                className="h-24 w-full overflow-visible"
                role="img"
                aria-label="Monthly score trend chart"
              >
                <line
                  x1="16"
                  y1="12"
                  x2="324"
                  y2="12"
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <line
                  x1="16"
                  y1="48"
                  x2="324"
                  y2="48"
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <line
                  x1="16"
                  y1="84"
                  x2="324"
                  y2="84"
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <polyline
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartPoints}
                />
                {sortedAsc.map((r, idx) => {
                  const x = 16 + (idx / (sortedAsc.length - 1)) * 308;
                  const y = 84 - ((r.overall_score - 1) / 4) * 72;
                  return (
                    <g key={r.id}>
                      <circle
                        cx={x}
                        cy={y}
                        r="4.5"
                        fill="#0284c7"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>
              <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-500">
                {sortedAsc.map((r) => (
                  <span key={r.id}>
                    {formatMonthLabel(r.review_month)} ({r.overall_score.toFixed(1)})
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="my-auto py-6 text-center text-xs text-slate-500">
              {sortedAsc.length === 1
                ? 'One check-in recorded so far. Your trendline appears after 2+ months.'
                : 'No monthly check-ins recorded yet.'}
            </div>
          )}
        </div>
      </div>

      {/* AI Personal Growth Digest */}
      <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50/80 via-white to-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-700">
              <Sparkles className="h-3.5 w-3.5" />
              AI Career & Growth Digest
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Synthesizes your manager&apos;s feedback across months into recurring strengths and next-month habits.
            </p>
          </div>
          <button
            type="button"
            disabled={aiLoading || sortedDesc.length === 0}
            onClick={handleGenerateGrowth}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {aiLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Synthesizing History...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                {growthDigest ? 'Refresh AI Digest' : 'Generate AI Growth Digest'}
              </>
            )}
          </button>
        </div>

        {aiError && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{aiError}</span>
          </div>
        )}

        {growthDigest && (
          <div className="mt-5 space-y-4 border-t border-sky-100 pt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium leading-relaxed text-slate-800">
                {growthDigest.trajectorySummary}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <Award className="h-4 w-4" />
                  Recurring Strengths
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {growthDigest.recurringStrengths.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-900">
                  <Target className="h-4 w-4" />
                  Next-Month Focus Habits
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {growthDigest.focusHabits.map((habit, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-600 font-mono text-[10px] font-bold text-white">
                        {i + 1}
                      </span>
                      <span>{habit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="text-right font-mono text-[11px] text-slate-400">
              Generated by {growthDigest.provider}
            </div>
          </div>
        )}
      </div>

      {/* Daily Attendance Record */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <CalendarCheck2 className="h-4 w-4 text-sky-600" />
              Daily Attendance Record · {formatMonthLabel(selectedAttendanceMonth)}
            </h3>
            <p className="text-xs text-slate-500">
              Verified and marked daily by your manager (read-only).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {monthAttendanceSummaries.map(({ month, summary }) => {
              const active = month === selectedAttendanceMonth;
              const shortLabel =
                month === currentMonth
                  ? formatMonthLabel(month)
                  : formatMonthLabel(month).split(' ')[0];
              return (
                <button
                  key={month}
                  type="button"
                  onClick={() => setSelectedAttendanceMonth(month)}
                  className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-sky-600 text-white shadow-2xs ring-2 ring-sky-600/20'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-sky-800'
                  }`}
                >
                  {shortLabel}: {summary.attendedDays}/{summary.workingDaysInMonth}
                </button>
              );
            })}
            {activeAttendanceSummary.totalMarked > 0 && (
              <>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  {activeAttendanceSummary.presentDays}P
                </span>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 ring-1 ring-amber-200">
                  {activeAttendanceSummary.lateDays}L
                </span>
                <span className="rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 ring-1 ring-rose-200">
                  {activeAttendanceSummary.absentDays}A
                </span>
              </>
            )}
          </div>
        </div>

        {selectedMonthLogs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-5 text-center text-xs text-slate-500">
            No daily attendance marks logged yet for {user.name} in {formatMonthLabel(selectedAttendanceMonth)}.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selectedMonthLogs.map((log) => (
              <div
                key={log.id}
                title={`${log.attendance_date} — ${log.status}`}
                className={`inline-flex items-center rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold ${
                  log.status === 'present'
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                    : log.status === 'late'
                    ? 'border-amber-200 bg-amber-50/70 text-amber-900'
                    : 'border-rose-200 bg-rose-50/70 text-rose-800'
                }`}
              >
                {log.attendance_date}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clean Monthly Feedback Timeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Calendar className="h-4 w-4 text-sky-600" />
            Monthly Score & Feedback Timeline
          </h3>
          <span className="text-xs text-slate-500">Newest first</span>
        </div>

        {sortedDesc.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              No monthly check-ins yet for {user.name}.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Switch to the Manager view to submit a review for this employee and it will appear here right away.
            </p>
          </div>
        ) : (
          <div className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-3.5 before:w-0.5 before:bg-slate-200">
            {sortedDesc.map((review, index) => {
              const tone = getScoreTone(review.overall_score);
              return (
                <div key={review.id} className="relative pl-10">
                  <span
                    className={`absolute top-1.5 left-1.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white ${
                      index === 0 ? 'bg-sky-600' : 'bg-slate-400'
                    }`}
                  />

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition hover:border-slate-300">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-base font-bold text-slate-900">
                            {formatMonthLabel(review.review_month)}
                          </span>
                          <ScorePill score={review.overall_score} />
                          <span className={`text-xs font-medium ${tone.text}`}>
                            {tone.label}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Reviewed by {review.manager_name} ·{' '}
                          <span className="font-mono">
                            {formatTimestamp(review.updated_at || review.created_at)}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* 3 Dimension Bars */}
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {DIMENSIONS.map((dim) => {
                        const value = review[dim.key];
                        const pct = (value / 5) * 100;
                        return (
                          <div
                            key={dim.key}
                            className="rounded-xl border border-slate-200/80 bg-white p-3"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-slate-600">
                                {dim.label}
                              </span>
                              <span className="font-mono font-bold text-slate-900">
                                {value}/5
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-sky-600 transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Written Manager Feedback */}
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3.5">
                      <MessageSquareQuote className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                      <p className="text-sm leading-relaxed text-slate-700">
                        {review.comment}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
