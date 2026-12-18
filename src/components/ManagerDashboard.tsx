'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  Loader2,
  AlertCircle,
  Users,
  Wand2,
  CalendarDays,
  History,
  CalendarCheck2,
  UserCheck,
  UserX,
  Timer,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import {
  AiCoachResult,
  AiTeamBriefResult,
  AttendanceInput,
  AttendanceLog,
  AttendanceStatus,
  Employee,
  Review,
  ReviewInput,
  SessionUser,
} from '@/types/crystal';
import {
  ScorePill,
  formatMonthLabel,
  formatTimestamp,
} from '@/components/ScoreBadge';
import {
  getTodayIsoDate,
  summarizeMonthlyAttendance,
} from '@/lib/attendance';

interface ManagerDashboardProps {
  manager: SessionUser;
  employees: Employee[];
  reviews: Review[];
  attendanceLogs: AttendanceLog[];
  loading: boolean;
  onSaveReview: (input: ReviewInput) => Promise<void>;
  onMarkAttendance: (input: AttendanceInput) => Promise<void>;
  onBulkMarkAttendance: (inputs: AttendanceInput[]) => Promise<void>;
}

const SCORE_LABELS: Record<number, string> = {
  1: 'Needs Urgent Support',
  2: 'Below Expectations',
  3: 'Meets Core Standard',
  4: 'Strong Performance',
  5: 'Role Model',
};

const QUICK_MONTHS = ['2026-12', '2026-11', '2026-10'];

function ScoreSelector({
  label,
  helper,
  value,
  onChange,
  extra,
}: {
  label: string;
  helper: string;
  value: number;
  onChange: (n: number) => void;
  extra?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-slate-900">{label}</div>
          <div className="text-xs text-slate-500">{helper}</div>
        </div>
        <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-semibold text-sky-700 ring-1 ring-slate-200">
          {value}/5 · {SCORE_LABELS[value]}
        </span>
      </div>
      {extra}
      <div className="mt-3 grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => {
          const active = value === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              className={`rounded-lg py-2 font-mono text-sm font-bold transition ${
                active
                  ? 'bg-sky-600 text-white shadow-xs ring-2 ring-sky-600/20'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-sky-50 hover:text-sky-700'
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: AttendanceStatus }) {
  if (status === 'present') {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
        <UserCheck className="h-3.5 w-3.5" />
        Present
      </span>
    );
  }
  if (status === 'late') {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
        <Timer className="h-3.5 w-3.5" />
        Late
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
      <UserX className="h-3.5 w-3.5" />
      Absent
    </span>
  );
}

export function ManagerDashboard({
  manager,
  employees,
  reviews,
  attendanceLogs,
  loading,
  onSaveReview,
  onMarkAttendance,
  onBulkMarkAttendance,
}: ManagerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'reviews' | 'attendance'>('reviews');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');
  const [selectedEmpId, setSelectedEmpId] = useState<string>(
    employees[0]?.id ?? 'emp-01'
  );
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'reviewed'>('all');

  // Daily Attendance Roll Call state (Draft -> Submit -> Edit)
  const [attendanceDate, setAttendanceDate] = useState<string>(() => getTodayIsoDate());
  const [attSearch, setAttSearch] = useState('');
  const [draftStatuses, setDraftStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [submittedDates, setSubmittedDates] = useState<Record<string, boolean>>({});
  const [editingAll, setEditingAll] = useState(false);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [submittingAttendance, setSubmittingAttendance] = useState(false);
  const [attendanceBanner, setAttendanceBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Review Form state
  const [outputQuality, setOutputQuality] = useState<number>(4);
  const [attendance, setAttendance] = useState<number>(4);
  const [teamwork, setTeamwork] = useState<number>(4);
  const [comment, setComment] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // AI Coach state
  const [coachResult, setCoachResult] = useState<AiCoachResult | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  // AI Team Brief state
  const [teamBrief, setTeamBrief] = useState<AiTeamBriefResult | null>(null);
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefError, setBriefError] = useState<string | null>(null);

  // Reviews for the active month keyed by employee_id
  const monthReviewsMap = useMemo(() => {
    const map = new Map<string, Review>();
    for (const r of reviews) {
      if (r.review_month === selectedMonth) {
        map.set(r.employee_id, r);
      }
    }
    return map;
  }, [reviews, selectedMonth]);

  const monthReviewsList = useMemo(
    () => Array.from(monthReviewsMap.values()),
    [monthReviewsMap]
  );

  const selectedEmployee = useMemo(
    () => employees.find((e) => e.id === selectedEmpId) ?? employees[0],
    [employees, selectedEmpId]
  );

  const selectedEmployeeHistory = useMemo(
    () =>
      reviews
        .filter((r) => r.employee_id === selectedEmployee?.id)
        .sort((a, b) => b.review_month.localeCompare(a.review_month)),
    [reviews, selectedEmployee]
  );

  const selectedEmployeeAttendance = useMemo(() => {
    if (!selectedEmployee) return null;
    return summarizeMonthlyAttendance(
      attendanceLogs,
      selectedEmployee.id,
      selectedMonth
    );
  }, [attendanceLogs, selectedEmployee, selectedMonth]);

  // Saved attendance logs for selected date keyed by employee_id
  const dateAttendanceMap = useMemo(() => {
    const map = new Map<string, AttendanceLog>();
    for (const log of attendanceLogs) {
      if (log.attendance_date === attendanceDate) {
        map.set(log.employee_id, log);
      }
    }
    return map;
  }, [attendanceLogs, attendanceDate]);

  const attendanceMonth = attendanceDate.slice(0, 7);

  const isDateSubmitted =
    dateAttendanceMap.size === employees.length ||
    Boolean(submittedDates[attendanceDate]);

  // Sync draftStatuses from saved DB rows whenever date or saved logs change
  useEffect(() => {
    const next: Record<string, AttendanceStatus> = {};
    for (const [empId, log] of dateAttendanceMap.entries()) {
      next[empId] = log.status;
    }
    setDraftStatuses(next);
    setEditingAll(false);
    setEditingRowId(null);
    setAttendanceBanner(null);
  }, [attendanceDate, dateAttendanceMap]);

  // Draft stats (including unsaved selections so KPIs update live as manager marks)
  const dateStats = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    const keys = Object.keys(draftStatuses);
    for (const empId of keys) {
      const st = draftStatuses[empId];
      if (st === 'present') present += 1;
      else if (st === 'late') late += 1;
      else if (st === 'absent') absent += 1;
    }
    return {
      marked: keys.length,
      present,
      late,
      absent,
    };
  }, [draftStatuses]);

  // Sync form fields whenever selected employee or month changes
  useEffect(() => {
    if (!selectedEmployee) return;
    const existing = monthReviewsMap.get(selectedEmployee.id);
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setComment(existing.comment);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment('');
    }
    setCoachResult(null);
    setCoachError(null);
    setSaveBanner(null);
  }, [selectedEmployee, selectedMonth, monthReviewsMap]);

  // Clear stale team brief when switching month
  useEffect(() => {
    setTeamBrief(null);
    setBriefError(null);
  }, [selectedMonth]);

  const kpis = useMemo(() => {
    const count = monthReviewsList.length;
    if (count === 0) {
      return { count: 0, output: 0, attendance: 0, teamwork: 0 };
    }
    return {
      count,
      output:
        monthReviewsList.reduce((s, r) => s + r.output_quality, 0) / count,
      attendance:
        monthReviewsList.reduce((s, r) => s + r.attendance, 0) / count,
      teamwork: monthReviewsList.reduce((s, r) => s + r.teamwork, 0) / count,
    };
  }, [monthReviewsList]);

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const hasReview = monthReviewsMap.has(emp.id);
      if (statusFilter === 'pending' && hasReview) return false;
      if (statusFilter === 'reviewed' && !hasReview) return false;
      if (!q) return true;
      return (
        emp.name.toLowerCase().includes(q) ||
        emp.role_title.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q)
      );
    });
  }, [employees, monthReviewsMap, search, statusFilter]);

  const filteredAttendanceEmployees = useMemo(() => {
    const q = attSearch.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (emp) =>
        emp.name.toLowerCase().includes(q) ||
        emp.role_title.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q)
    );
  }, [employees, attSearch]);

  const previewOverall = Number(
    ((outputQuality + attendance + teamwork) / 3).toFixed(2)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    if (!comment.trim()) {
      setSaveBanner({
        type: 'error',
        text: 'Please add a written comment before submitting the review.',
      });
      return;
    }

    setSaving(true);
    setSaveBanner(null);
    try {
      await onSaveReview({
        employee_id: selectedEmployee.id,
        employee_name: selectedEmployee.name,
        manager_name: manager.name,
        review_month: selectedMonth,
        output_quality: outputQuality,
        attendance,
        teamwork,
        comment: comment.trim(),
      });
      setSaveBanner({
        type: 'success',
        text: `Saved ${formatMonthLabel(selectedMonth)} check-in for ${selectedEmployee.name}.`,
      });
    } catch (err) {
      setSaveBanner({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Could not save monthly review.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAiCoach = async () => {
    if (!selectedEmployee) return;
    setCoachLoading(true);
    setCoachError(null);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'coach',
          employeeName: selectedEmployee.name,
          roleTitle: selectedEmployee.role_title,
          reviewMonth: selectedMonth,
          scores: {
            output_quality: outputQuality,
            attendance,
            teamwork,
          },
          attendanceSummary: selectedEmployeeAttendance ?? undefined,
          draftComment: comment.trim(),
          recentHistory: selectedEmployeeHistory
            .filter((r) => r.review_month !== selectedMonth)
            .slice(0, 2)
            .map((r) => ({
              review_month: r.review_month,
              output_quality: r.output_quality,
              attendance: r.attendance,
              teamwork: r.teamwork,
              comment: r.comment,
            })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'AI Coach failed.');
      }
      setCoachResult(json as AiCoachResult);
    } catch (err) {
      setCoachError(
        err instanceof Error ? err.message : 'Failed to run AI Coach.'
      );
    } finally {
      setCoachLoading(false);
    }
  };

  const handleTeamBrief = async () => {
    setBriefLoading(true);
    setBriefError(null);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'team-brief',
          reviewMonth: selectedMonth,
          totalEmployees: employees.length,
          reviews: monthReviewsList,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'AI Team Pulse Brief failed.');
      }
      setTeamBrief(json as AiTeamBriefResult);
    } catch (err) {
      setBriefError(
        err instanceof Error ? err.message : 'Failed to generate Team Pulse Brief.'
      );
    } finally {
      setBriefLoading(false);
    }
  };

  const handleDraftSelect = (empId: string, status: AttendanceStatus) => {
    setDraftStatuses((prev) => ({ ...prev, [empId]: status }));
    setAttendanceBanner(null);
  };

  const handleMarkRemainingPresentDraft = () => {
    setDraftStatuses((prev) => {
      const next = { ...prev };
      for (const emp of employees) {
        if (!next[emp.id]) {
          next[emp.id] = 'present';
        }
      }
      return next;
    });
    setAttendanceBanner(null);
  };

  const handleSubmitAllAttendance = async () => {
    const inputs: AttendanceInput[] = [];
    for (const emp of employees) {
      const status = draftStatuses[emp.id];
      if (status) {
        inputs.push({
          employee_id: emp.id,
          employee_name: emp.name,
          attendance_date: attendanceDate,
          status,
          marked_by: manager.name,
        });
      }
    }

    if (inputs.length === 0) {
      setAttendanceBanner({
        type: 'error',
        text: 'Please mark at least one employee before submitting attendance.',
      });
      return;
    }

    setSubmittingAttendance(true);
    setAttendanceBanner(null);
    try {
      await onBulkMarkAttendance(inputs);
      setSubmittedDates((prev) => ({ ...prev, [attendanceDate]: true }));
      setEditingAll(false);
      setEditingRowId(null);
      setAttendanceBanner({
        type: 'success',
        text: `Attendance submitted for ${attendanceDate} (${inputs.length}/${employees.length} employees saved).`,
      });
    } catch (err) {
      setAttendanceBanner({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Failed to submit daily attendance.',
      });
    } finally {
      setSubmittingAttendance(false);
    }
  };

  const handleSaveSingleRowEdit = async (emp: Employee) => {
    const status = draftStatuses[emp.id];
    if (!status) return;
    setSubmittingAttendance(true);
    setAttendanceBanner(null);
    try {
      await onMarkAttendance({
        employee_id: emp.id,
        employee_name: emp.name,
        attendance_date: attendanceDate,
        status,
        marked_by: manager.name,
      });
      setEditingRowId(null);
      setAttendanceBanner({
        type: 'success',
        text: `Updated ${emp.name}'s attendance on ${attendanceDate} to ${status}.`,
      });
    } catch (err) {
      setAttendanceBanner({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not update employee attendance.',
      });
    } finally {
      setSubmittingAttendance(false);
    }
  };

  const handleCancelEditAll = () => {
    const reverted: Record<string, AttendanceStatus> = {};
    for (const [empId, log] of dateAttendanceMap.entries()) {
      reverted[empId] = log.status;
    }
    setDraftStatuses(reverted);
    setEditingAll(false);
    setEditingRowId(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-sky-600" />
        Loading Crystal Group team roster and reviews...
      </div>
    );
  }

  const pendingCount = employees.length - kpis.count;
  const completionPct =
    employees.length > 0 ? Math.round((kpis.count / employees.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Manager Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'reviews'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Monthly Check-Ins
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'attendance'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarCheck2 className="h-3.5 w-3.5" />
            Daily Attendance
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                activeTab === 'attendance'
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {dateAttendanceMap.size}/{employees.length}
            </span>
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Only managers can mark daily attendance and submit monthly reviews.
        </p>
      </div>

      {activeTab === 'attendance' ? (
        <div className="space-y-5">
          {/* Daily Attendance Header & Roll-Call Controls */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Daily Team Attendance Roll Call
                </h2>
                <p className="text-xs text-slate-500">
                  Mark every employee Present, Late, or Absent, then click Submit Attendance. Any submitted entry can be edited anytime if marked incorrectly.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                  <CalendarDays className="h-4 w-4 text-sky-600" />
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => {
                      if (e.target.value) setAttendanceDate(e.target.value);
                    }}
                    className="bg-transparent font-mono text-xs font-semibold text-slate-900 focus:outline-none"
                    aria-label="Attendance date"
                  />
                </label>

                {(!isDateSubmitted || editingAll) &&
                  dateStats.marked < employees.length && (
                    <button
                      type="button"
                      onClick={handleMarkRemainingPresentDraft}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Mark Remaining Present ({employees.length - dateStats.marked})
                    </button>
                  )}

                {isDateSubmitted && !editingAll ? (
                  <button
                    type="button"
                    onClick={() => setEditingAll(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit Attendance
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2">
                    {editingAll && (
                      <button
                        type="button"
                        onClick={handleCancelEditAll}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={submittingAttendance || dateStats.marked === 0}
                      onClick={handleSubmitAllAttendance}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submittingAttendance ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      {editingAll
                        ? `Save Attendance Changes (${dateStats.marked}/${employees.length})`
                        : `Submit Attendance (${dateStats.marked}/${employees.length})`}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-xs text-slate-500">
                  {isDateSubmitted && !editingAll
                    ? `Submitted on ${attendanceDate}`
                    : `Marked on ${attendanceDate}`}
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900">
                  {dateStats.marked}{' '}
                  <span className="text-xs font-normal text-slate-400">
                    / {employees.length}
                  </span>
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-3">
                <div className="text-xs text-emerald-700">Present</div>
                <div className="mt-1 font-mono text-xl font-bold text-emerald-800">
                  {dateStats.present}
                </div>
              </div>
              <div className="rounded-xl bg-amber-50/70 p-3">
                <div className="text-xs text-amber-800">Late</div>
                <div className="mt-1 font-mono text-xl font-bold text-amber-900">
                  {dateStats.late}
                </div>
              </div>
              <div className="rounded-xl bg-rose-50/70 p-3">
                <div className="text-xs text-rose-700">Absent</div>
                <div className="mt-1 font-mono text-xl font-bold text-rose-800">
                  {dateStats.absent}
                </div>
              </div>
            </div>

            {attendanceBanner && (
              <div
                className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs font-medium ${
                  attendanceBanner.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}
              >
                {attendanceBanner.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{attendanceBanner.text}</span>
              </div>
            )}

            {isDateSubmitted && !editingAll && !attendanceBanner && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
                <span className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Attendance for <strong className="font-mono">{attendanceDate}</strong> is submitted ({dateAttendanceMap.size}/{employees.length}). Click <strong>Edit</strong> on any employee row if you need to correct a mark.
                </span>
              </div>
            )}
          </div>

          {/* 20-Employee Attendance List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-900">
                Team Attendance · {attendanceDate}
              </h3>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={attSearch}
                  onChange={(e) => setAttSearch(e.target.value)}
                  placeholder="Filter employee or department..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredAttendanceEmployees.map((emp) => {
                const activeStatus = draftStatuses[emp.id];
                const savedLog = dateAttendanceMap.get(emp.id);
                const isRowEditable =
                  !isDateSubmitted || editingAll || editingRowId === emp.id;

                const activeMonthSummary = summarizeMonthlyAttendance(
                  attendanceLogs,
                  emp.id,
                  attendanceMonth
                );
                const novSummary = summarizeMonthlyAttendance(
                  attendanceLogs,
                  emp.id,
                  '2026-11'
                );
                const octSummary = summarizeMonthlyAttendance(
                  attendanceLogs,
                  emp.id,
                  '2026-10'
                );

                return (
                  <div
                    key={emp.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-bold text-slate-700">
                        {emp.avatar_initials}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold text-slate-900">
                            {emp.name}
                          </span>
                          <span className="rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-800 ring-1 ring-sky-200">
                            {formatMonthLabel(attendanceMonth)}:{' '}
                            {activeMonthSummary.attendedDays}/
                            {activeMonthSummary.workingDaysInMonth}
                          </span>
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {emp.role_title} · {emp.department}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {attendanceMonth !== '2026-11' &&
                        attendanceMonth !== '2026-10' && (
                          <span className="hidden rounded-lg bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-600 ring-1 ring-slate-200 sm:inline-block">
                            Nov: {novSummary.attendedDays}/{novSummary.workingDaysInMonth} · Oct: {octSummary.attendedDays}/{octSummary.workingDaysInMonth}
                          </span>
                        )}

                      {isRowEditable ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDraftSelect(emp.id, 'present')}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                              activeStatus === 'present'
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800'
                            }`}
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            Present
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDraftSelect(emp.id, 'late')}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                              activeStatus === 'late'
                                ? 'bg-amber-500 text-white shadow-2xs'
                                : 'border border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800'
                            }`}
                          >
                            <Timer className="h-3.5 w-3.5" />
                            Late
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDraftSelect(emp.id, 'absent')}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                              activeStatus === 'absent'
                                ? 'bg-rose-600 text-white shadow-2xs'
                                : 'border border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800'
                            }`}
                          >
                            <UserX className="h-3.5 w-3.5" />
                            Absent
                          </button>

                          {editingRowId === emp.id && !editingAll && (
                            <>
                              <button
                                type="button"
                                disabled={submittingAttendance || !activeStatus}
                                onClick={() => handleSaveSingleRowEdit(emp)}
                                className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
                                title="Save corrected attendance"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (savedLog) {
                                    setDraftStatuses((prev) => ({
                                      ...prev,
                                      [emp.id]: savedLog.status,
                                    }));
                                  }
                                  setEditingRowId(null);
                                }}
                                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
                                title="Cancel edit"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          {savedLog ? (
                            <StatusBadge status={savedLog.status} />
                          ) : (
                            <span className="text-xs text-slate-400">Unmarked</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingRowId(emp.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-sky-300 hover:text-sky-700"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {(!isDateSubmitted || editingAll) && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="text-xs text-slate-500">
                  {dateStats.marked === employees.length
                    ? `All ${employees.length} employees marked for ${attendanceDate}.`
                    : `${dateStats.marked} of ${employees.length} marked so far.`}
                </span>
                <button
                  type="button"
                  disabled={submittingAttendance || dateStats.marked === 0}
                  onClick={handleSubmitAllAttendance}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingAttendance ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  {editingAll
                    ? `Save Attendance Changes (${dateStats.marked}/${employees.length})`
                    : `Submit Attendance (${dateStats.marked}/${employees.length})`}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Month selector + Team KPIs */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Monthly Team Check-Ins
                </h2>
                <p className="text-xs text-slate-500">
                  Score each employee 1–5 across Output Quality, Attendance, and Teamwork, then add written feedback.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                  {QUICK_MONTHS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSelectedMonth(m)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        selectedMonth === m
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {formatMonthLabel(m)}
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600">
                  <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => {
                      if (e.target.value) setSelectedMonth(e.target.value);
                    }}
                    className="font-mono text-xs text-slate-800 focus:outline-none"
                    aria-label="Pick review month"
                  />
                </label>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Completion</span>
                  <span className="font-mono font-semibold text-sky-700">
                    {completionPct}%
                  </span>
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900">
                  {kpis.count}{' '}
                  <span className="text-sm font-normal text-slate-400">
                    / {employees.length}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-sky-600 transition-all"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Avg Output Quality</div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900">
                  {kpis.count > 0 ? kpis.output.toFixed(2) : '—'}
                  <span className="ml-1 text-xs font-normal text-slate-400">/ 5</span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Avg Attendance</div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900">
                  {kpis.count > 0 ? kpis.attendance.toFixed(2) : '—'}
                  <span className="ml-1 text-xs font-normal text-slate-400">/ 5</span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Avg Teamwork</div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900">
                  {kpis.count > 0 ? kpis.teamwork.toFixed(2) : '—'}
                  <span className="ml-1 text-xs font-normal text-slate-400">/ 5</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Team Pulse Brief */}
          <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50/70 via-white to-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Team Pulse Brief · {formatMonthLabel(selectedMonth)}
                </div>
                <p className="mt-0.5 text-xs text-slate-600">
                  {kpis.count > 0
                    ? `Synthesizes all ${kpis.count} submitted reviews for this month into team strengths, risks, and priority 1:1 follow-ups.`
                    : 'Submit at least one review for this month to generate an AI Team Pulse Brief.'}
                </p>
              </div>
              <button
                type="button"
                disabled={briefLoading || kpis.count === 0}
                onClick={handleTeamBrief}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {briefLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Analyzing {kpis.count} Reviews...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                    {teamBrief ? 'Refresh Team Pulse Brief' : 'Generate Team Pulse Brief'}
                  </>
                )}
              </button>
            </div>

            {briefError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>{briefError}</span>
              </div>
            )}

            {teamBrief && (
              <div className="mt-4 space-y-4 border-t border-sky-100 pt-4">
                <p className="text-sm font-semibold text-slate-900">
                  {teamBrief.headline}
                </p>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                    <div className="text-xs font-semibold text-emerald-800">
                      Team Strengths
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {teamBrief.strengths.map((s, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
                    <div className="text-xs font-semibold text-amber-900">
                      Operational Watchouts
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {teamBrief.watchouts.map((w, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-4">
                    <div className="text-xs font-semibold text-sky-900">
                      Priority 1:1 Follow-Ups
                    </div>
                    {teamBrief.priorityFollowUps.length === 0 ? (
                      <p className="mt-2 text-xs text-slate-600">
                        No urgent follow-ups flagged this month.
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-2 text-xs text-slate-700">
                        {teamBrief.priorityFollowUps.map((f, idx) => {
                          const matchedEmp = employees.find(
                            (e) =>
                              e.name.toLowerCase() === f.employeeName.toLowerCase()
                          );
                          return (
                            <li key={idx} className="rounded-lg bg-white p-2 ring-1 ring-sky-100">
                              <button
                                type="button"
                                onClick={() => {
                                  if (matchedEmp) setSelectedEmpId(matchedEmp.id);
                                }}
                                className="font-semibold text-sky-700 hover:underline"
                              >
                                {f.employeeName}
                              </button>
                              <p className="mt-0.5 text-[11px] text-slate-600">
                                {f.reason}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </div>
                <div className="text-right font-mono text-[11px] text-slate-400">
                  Generated by {teamBrief.provider}
                </div>
              </div>
            )}
          </div>

          {/* Main Split: 20-Employee Roster + Check-in Form */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Team Roster */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-5">
              <div className="flex items-center justify-between gap-2 pb-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Users className="h-4 w-4 text-sky-600" />
                  Team Roster ({employees.length})
                </h3>
                <div className="flex gap-1">
                  {(
                    [
                      { id: 'all', label: `All (${employees.length})` },
                      { id: 'pending', label: `Pending (${pendingCount})` },
                      { id: 'reviewed', label: `Done (${kpis.count})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                        statusFilter === tab.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative mb-3">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, role, or department..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="max-h-[580px] space-y-1.5 overflow-y-auto pr-1">
                {filteredEmployees.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-500">
                    No employees match your filter.
                  </p>
                ) : (
                  filteredEmployees.map((emp) => {
                    const review = monthReviewsMap.get(emp.id);
                    const isSelected = selectedEmployee?.id === emp.id;
                    const monthAtt = summarizeMonthlyAttendance(
                      attendanceLogs,
                      emp.id,
                      selectedMonth
                    );
                    return (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => setSelectedEmpId(emp.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left transition ${
                          isSelected
                            ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-500/15'
                            : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                              isSelected
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {emp.avatar_initials}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-sm font-semibold text-slate-900">
                                {emp.name}
                              </span>
                              <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                                {monthAtt.attendedDays}/{monthAtt.workingDaysInMonth}
                              </span>
                            </div>
                            <div className="truncate text-[11px] text-slate-500">
                              {emp.role_title} · {emp.department}
                            </div>
                          </div>
                        </div>

                        {review ? (
                          <ScorePill score={review.overall_score} />
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                            <Clock className="h-3 w-3" />
                            Pending
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right: Scoring Form & Employee History */}
            <div className="space-y-6 lg:col-span-7">
              {selectedEmployee && (
                <form
                  onSubmit={handleSubmit}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 font-mono text-sm font-bold text-white">
                        {selectedEmployee.avatar_initials}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {selectedEmployee.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {selectedEmployee.role_title} · {selectedEmployee.department}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        {monthReviewsMap.has(selectedEmployee.id)
                          ? `Editing ${formatMonthLabel(selectedMonth)}`
                          : `New Check-In · ${formatMonthLabel(selectedMonth)}`}
                      </div>
                      <div className="mt-1 flex items-center justify-end gap-2">
                        <span className="text-xs text-slate-500">Overall:</span>
                        <ScorePill score={previewOverall} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <ScoreSelector
                      label="Output Quality"
                      helper="Accuracy, cold-chain compliance, SOP discipline & throughput"
                      value={outputQuality}
                      onChange={setOutputQuality}
                    />
                    <ScoreSelector
                      label="Attendance"
                      helper="Shift punctuality, huddle readiness & reliable coverage"
                      value={attendance}
                      onChange={setAttendance}
                      extra={
                        selectedEmployeeAttendance && (
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-100 bg-white px-3 py-2 text-xs">
                            {selectedEmployeeAttendance.totalMarked > 0 ? (
                              <>
                                <span className="text-slate-700">
                                  <strong>{formatMonthLabel(selectedMonth)}:</strong>{' '}
                                  <span className="font-mono font-semibold text-slate-900">
                                    {selectedEmployeeAttendance.attendedDays}/
                                    {selectedEmployeeAttendance.workingDaysInMonth} days
                                  </span>{' '}
                                  (
                                  <span className="font-mono text-emerald-700">
                                    {selectedEmployeeAttendance.presentDays}P
                                  </span>{' '}
                                  ·{' '}
                                  <span className="font-mono text-amber-700">
                                    {selectedEmployeeAttendance.lateDays}L
                                  </span>{' '}
                                  ·{' '}
                                  <span className="font-mono text-rose-700">
                                    {selectedEmployeeAttendance.absentDays}A
                                  </span>{' '}
                                  · {selectedEmployeeAttendance.attendanceRate}%)
                                </span>
                                {selectedEmployeeAttendance.suggestedScore !== null && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setAttendance(
                                        selectedEmployeeAttendance.suggestedScore!
                                      )
                                    }
                                    className="rounded-md bg-sky-50 px-2 py-1 font-semibold text-sky-700 ring-1 ring-sky-200 transition hover:bg-sky-100"
                                  >
                                    Use Suggested {selectedEmployeeAttendance.suggestedScore}/5
                                  </button>
                                )}
                              </>
                            ) : (
                              <>
                                <span className="text-slate-500">
                                  No daily attendance marked yet for {formatMonthLabel(selectedMonth)} (0/{selectedEmployeeAttendance.workingDaysInMonth} working days).
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setActiveTab('attendance')}
                                  className="font-semibold text-sky-700 hover:underline"
                                >
                                  Mark Daily Attendance →
                                </button>
                              </>
                            )}
                          </div>
                        )
                      }
                    />
                    <ScoreSelector
                      label="Teamwork"
                      helper="Shift handovers, cross-team communication & peer support"
                      value={teamwork}
                      onChange={setTeamwork}
                    />
                  </div>

                  {/* Written comment + AI Coach */}
                  <div className="mt-5">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="manager-comment"
                        className="text-sm font-semibold text-slate-900"
                      >
                        Manager Written Feedback
                      </label>
                      <button
                        type="button"
                        disabled={coachLoading}
                        onClick={handleAiCoach}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 disabled:opacity-50"
                      >
                        {coachLoading ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Coaching...
                          </>
                        ) : (
                          <>
                            <Wand2 className="h-3.5 w-3.5 text-sky-600" />
                            AI Coach & Align
                          </>
                        )}
                      </button>
                    </div>

                    <textarea
                      id="manager-comment"
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Write rough notes or full feedback (e.g., 'Zero thermal alarms in Zone B, though missed two 7 AM huddles') — then optionally click AI Coach & Align to check score alignment & polish."
                      className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  {/* AI Coach Output */}
                  {coachError && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                      <span>{coachError}</span>
                    </div>
                  )}

                  {coachResult && (
                    <div className="mt-4 space-y-3 rounded-xl border border-sky-200 bg-sky-50/60 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            coachResult.alignmentStatus === 'aligned'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {coachResult.alignmentStatus === 'aligned' ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          )}
                          {coachResult.alignmentStatus === 'aligned'
                            ? 'Scores & Notes Aligned'
                            : 'Score-Comment Mismatch Flagged'}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {coachResult.provider}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-slate-700">
                        {coachResult.alignmentNote}
                      </p>

                      <div className="rounded-lg border border-sky-100 bg-white p-3">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Suggested Constructive Feedback
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-800">
                          {coachResult.improvedComment}
                        </p>
                        <p className="mt-2 text-xs text-sky-800">
                          <strong>Next Month Action:</strong>{' '}
                          {coachResult.nextMonthAction}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setComment(
                              `${coachResult.improvedComment}\n\nNext-month focus: ${coachResult.nextMonthAction}`
                            )
                          }
                          className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700"
                        >
                          Use Suggested Feedback
                        </button>
                      </div>
                    </div>
                  )}

                  {saveBanner && (
                    <div
                      className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs font-medium ${
                        saveBanner.type === 'success'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-rose-200 bg-rose-50 text-rose-800'
                      }`}
                    >
                      {saveBanner.type === 'success' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 shrink-0" />
                      )}
                      <span>{saveBanner.text}</span>
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-50"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          {monthReviewsMap.has(selectedEmployee.id)
                            ? 'Update Monthly Review'
                            : 'Submit Monthly Review'}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Selected Employee Recent History */}
              {selectedEmployee && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <History className="h-4 w-4 text-sky-600" />
                    {selectedEmployee.name}&apos;s Past Check-Ins
                  </h4>
                  {selectedEmployeeHistory.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500">
                      No check-ins recorded yet for {selectedEmployee.name}.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-3">
                      {selectedEmployeeHistory.map((r) => (
                        <div
                          key={r.id}
                          className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                {formatMonthLabel(r.review_month)}
                              </span>
                              <ScorePill score={r.overall_score} />
                            </div>
                            <span className="font-mono text-[11px] text-slate-400">
                              O:{r.output_quality} · A:{r.attendance} · T:{r.teamwork} ·{' '}
                              {formatTimestamp(r.updated_at || r.created_at)}
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-700">
                            {r.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
