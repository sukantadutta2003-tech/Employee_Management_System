import { AttendanceLog, MonthlyAttendanceSummary } from '@/types/crystal';

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function summarizeMonthlyAttendance(
  logs: AttendanceLog[],
  employeeId: string,
  month: string
): MonthlyAttendanceSummary {
  const matching = logs.filter(
    (l) =>
      l.employee_id === employeeId && l.attendance_date.startsWith(`${month}-`)
  );

  let presentDays = 0;
  let lateDays = 0;
  let absentDays = 0;

  for (const log of matching) {
    if (log.status === 'present') presentDays += 1;
    else if (log.status === 'late') lateDays += 1;
    else if (log.status === 'absent') absentDays += 1;
  }

  const totalMarked = matching.length;
  if (totalMarked === 0) {
    return {
      month,
      presentDays: 0,
      lateDays: 0,
      absentDays: 0,
      totalMarked: 0,
      attendanceRate: 0,
      suggestedScore: null,
    };
  }

  // Present = 100% credit, Late = 60% credit, Absent = 0% credit
  const weighted = presentDays * 1 + lateDays * 0.6;
  const attendanceRate = Math.round((weighted / totalMarked) * 100);

  let suggestedScore = 1;
  if (attendanceRate >= 95 && absentDays === 0 && lateDays <= 1) {
    suggestedScore = 5;
  } else if (attendanceRate >= 85) {
    suggestedScore = 4;
  } else if (attendanceRate >= 72) {
    suggestedScore = 3;
  } else if (attendanceRate >= 55) {
    suggestedScore = 2;
  }

  return {
    month,
    presentDays,
    lateDays,
    absentDays,
    totalMarked,
    attendanceRate,
    suggestedScore,
  };
}
