export type UserRole = 'manager' | 'employee';

export type AttendanceStatus = 'present' | 'late' | 'absent';

export interface Employee {
  id: string;
  name: string;
  role_title: string;
  department: string;
  email: string;
  avatar_initials: string;
  created_at?: string;
}

export interface Review {
  id: string;
  employee_id: string;
  employee_name: string;
  manager_name: string;
  review_month: string; // YYYY-MM
  output_quality: number; // 1-5
  attendance: number; // 1-5
  teamwork: number; // 1-5
  overall_score: number;
  comment: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewInput {
  employee_id: string;
  employee_name: string;
  manager_name: string;
  review_month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
}

export interface AttendanceLog {
  id: string;
  employee_id: string;
  employee_name: string;
  attendance_date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  marked_by: string;
  note?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AttendanceInput {
  employee_id: string;
  employee_name: string;
  attendance_date: string;
  status: AttendanceStatus;
  marked_by: string;
  note?: string;
}

export interface MonthlyAttendanceSummary {
  month: string;
  presentDays: number;
  lateDays: number;
  absentDays: number;
  attendedDays: number;
  workingDaysInMonth: number;
  totalMarked: number;
  attendanceRate: number; // 0-100
  suggestedScore: number | null; // 1-5 or null if no logs
}

export interface SessionUser {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  title: string;
  department: string;
  avatar_initials: string;
}

export interface AiCoachResult {
  provider: string;
  alignmentStatus: 'aligned' | 'needs_attention';
  alignmentNote: string;
  improvedComment: string;
  nextMonthAction: string;
}

export interface AiTeamBriefResult {
  provider: string;
  headline: string;
  strengths: string[];
  watchouts: string[];
  priorityFollowUps: Array<{
    employeeName: string;
    reason: string;
  }>;
}

export interface AiEmployeeGrowthResult {
  provider: string;
  trajectorySummary: string;
  recurringStrengths: string[];
  focusHabits: string[];
}
