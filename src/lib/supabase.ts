import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  AttendanceInput,
  AttendanceLog,
  Employee,
  Review,
  ReviewInput,
} from '@/types/crystal';
import { SEED_ATTENDANCE_LOGS, SEED_EMPLOYEES, SEED_REVIEWS } from '@/lib/seed-data';

const LOCAL_REVIEWS_KEY = 'crystal_people_local_reviews_v3';
const LOCAL_ATTENDANCE_KEY = 'crystal_people_local_attendance_v2';

let cachedClient: SupabaseClient | null = null;

function normalizeSupabaseUrl(raw?: string): string | null {
  const trimmed = raw?.trim();
  if (
    !trimmed ||
    !trimmed.startsWith('http') ||
    trimmed.includes('your-project-id')
  ) {
    return null;
  }
  try {
    return new URL(trimmed).origin;
  } catch {
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && key && !key.includes('your-supabase-anon-key'));
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)!;
  if (!cachedClient) {
    cachedClient = createClient(
      url,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim()
    );
  }
  return cachedClient;
}

function readLocalPreviewReviews(): Review[] {
  if (typeof window === 'undefined') return [...SEED_REVIEWS];
  try {
    const raw = window.localStorage.getItem(LOCAL_REVIEWS_KEY);
    if (!raw) {
      window.localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(SEED_REVIEWS));
      return [...SEED_REVIEWS];
    }
    const parsed = JSON.parse(raw) as Review[];
    return Array.isArray(parsed) ? parsed : [...SEED_REVIEWS];
  } catch {
    return [...SEED_REVIEWS];
  }
}

function writeLocalPreviewReviews(reviews: Review[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

export async function fetchEmployees(): Promise<{
  employees: Employee[];
  source: 'supabase' | 'local';
  warning?: string;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { employees: SEED_EMPLOYEES, source: 'local' };
  }

  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    return {
      employees: SEED_EMPLOYEES,
      source: 'local',
      warning: `Supabase employees query failed (${error.message}). Showing fallback roster.`,
    };
  }

  if (!data || data.length === 0) {
    return {
      employees: SEED_EMPLOYEES,
      source: 'supabase',
      warning: 'Connected to Supabase, but `employees` table is empty. Run supabase/schema.sql to seed the 20 employees.',
    };
  }

  return { employees: data as Employee[], source: 'supabase' };
}

export async function fetchReviews(employeeId?: string): Promise<{
  reviews: Review[];
  source: 'supabase' | 'local';
  warning?: string;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const local = readLocalPreviewReviews();
    const filtered = employeeId
      ? local.filter((r) => r.employee_id === employeeId)
      : local;
    return {
      reviews: filtered.sort(
        (a, b) =>
          b.review_month.localeCompare(a.review_month) ||
          b.created_at.localeCompare(a.created_at)
      ),
      source: 'local',
    };
  }

  let query = supabase
    .from('reviews')
    .select('*')
    .order('review_month', { ascending: false })
    .order('created_at', { ascending: false });

  if (employeeId) {
    query = query.eq('employee_id', employeeId);
  }

  const { data, error } = await query;

  if (error) {
    const local = readLocalPreviewReviews();
    const filtered = employeeId
      ? local.filter((r) => r.employee_id === employeeId)
      : local;
    return {
      reviews: filtered,
      source: 'local',
      warning: `Supabase reviews query failed (${error.message}).`,
    };
  }

  const normalized = (data ?? []).map((row) => ({
    ...row,
    overall_score: Number(
      row.overall_score ?? (row.output_quality + row.attendance + row.teamwork) / 3
    ),
  })) as Review[];

  return { reviews: normalized, source: 'supabase' };
}

export async function upsertReview(input: ReviewInput): Promise<{
  review: Review;
  source: 'supabase' | 'local';
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const current = readLocalPreviewReviews();
    const now = new Date().toISOString();
    const overall = Number(
      ((input.output_quality + input.attendance + input.teamwork) / 3).toFixed(2)
    );
    const existingIndex = current.findIndex(
      (r) => r.employee_id === input.employee_id && r.review_month === input.review_month
    );

    const saved: Review =
      existingIndex >= 0
        ? {
            ...current[existingIndex],
            ...input,
            overall_score: overall,
            updated_at: now,
          }
        : {
            id: `local-${input.employee_id}-${input.review_month}`,
            ...input,
            overall_score: overall,
            created_at: now,
            updated_at: now,
          };

    const next =
      existingIndex >= 0
        ? current.map((r, i) => (i === existingIndex ? saved : r))
        : [saved, ...current];

    writeLocalPreviewReviews(next);
    return { review: saved, source: 'local' };
  }

  const payload = {
    employee_id: input.employee_id,
    employee_name: input.employee_name,
    manager_name: input.manager_name,
    review_month: input.review_month,
    output_quality: input.output_quality,
    attendance: input.attendance,
    teamwork: input.teamwork,
    comment: input.comment.trim(),
  };

  const { data, error } = await supabase
    .from('reviews')
    .upsert(payload, { onConflict: 'employee_id,review_month' })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to save review to Supabase.');
  }

  return {
    review: {
      ...data,
      overall_score: Number(
        data.overall_score ?? (data.output_quality + data.attendance + data.teamwork) / 3
      ),
    } as Review,
    source: 'supabase',
  };
}

function readLocalAttendanceLogs(): AttendanceLog[] {
  if (typeof window === 'undefined') return [...SEED_ATTENDANCE_LOGS];
  try {
    const raw = window.localStorage.getItem(LOCAL_ATTENDANCE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        LOCAL_ATTENDANCE_KEY,
        JSON.stringify(SEED_ATTENDANCE_LOGS)
      );
      return [...SEED_ATTENDANCE_LOGS];
    }
    const parsed = JSON.parse(raw) as AttendanceLog[];
    return Array.isArray(parsed) ? parsed : [...SEED_ATTENDANCE_LOGS];
  } catch {
    return [...SEED_ATTENDANCE_LOGS];
  }
}

function writeLocalAttendanceLogs(logs: AttendanceLog[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_ATTENDANCE_KEY, JSON.stringify(logs));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchAttendanceLogs(employeeId?: string): Promise<{
  logs: AttendanceLog[];
  source: 'supabase' | 'local';
  tableMissing?: boolean;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const local = readLocalAttendanceLogs();
    const filtered = employeeId
      ? local.filter((l) => l.employee_id === employeeId)
      : local;
    return {
      logs: filtered.sort((a, b) =>
        b.attendance_date.localeCompare(a.attendance_date)
      ),
      source: 'local',
    };
  }

  const allRows: AttendanceLog[] = [];
  const pageSize = 1000;
  let offset = 0;

  while (true) {
    let query = supabase
      .from('attendance_logs')
      .select('*')
      .order('attendance_date', { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (employeeId) {
      query = query.eq('employee_id', employeeId);
    }

    const { data, error } = await query;

    if (error) {
      const local = readLocalAttendanceLogs();
      const filtered = employeeId
        ? local.filter((l) => l.employee_id === employeeId)
        : local;
      return {
        logs: filtered.sort((a, b) =>
          b.attendance_date.localeCompare(a.attendance_date)
        ),
        source: 'local',
        tableMissing: true,
      };
    }

    const batch = (data ?? []) as AttendanceLog[];
    allRows.push(...batch);
    if (batch.length < pageSize) break;
    offset += pageSize;
  }

  return {
    logs: allRows,
    source: 'supabase',
  };
}

export async function upsertAttendanceLog(input: AttendanceInput): Promise<{
  log: AttendanceLog;
  source: 'supabase' | 'local';
  tableMissing?: boolean;
}> {
  const supabase = getSupabaseClient();
  const upsertLocal = (tableMissing = false): {
    log: AttendanceLog;
    source: 'local';
    tableMissing?: boolean;
  } => {
    const current = readLocalAttendanceLogs();
    const now = new Date().toISOString();
    const idx = current.findIndex(
      (l) =>
        l.employee_id === input.employee_id &&
        l.attendance_date === input.attendance_date
    );
    const saved: AttendanceLog =
      idx >= 0
        ? { ...current[idx], ...input, updated_at: now }
        : {
            id: `att-${input.employee_id}-${input.attendance_date}`,
            ...input,
            created_at: now,
            updated_at: now,
          };
    const next =
      idx >= 0 ? current.map((l, i) => (i === idx ? saved : l)) : [saved, ...current];
    writeLocalAttendanceLogs(next);
    return { log: saved, source: 'local', tableMissing };
  };

  if (!supabase) return upsertLocal(false);

  const { data, error } = await supabase
    .from('attendance_logs')
    .upsert(
      {
        employee_id: input.employee_id,
        employee_name: input.employee_name,
        attendance_date: input.attendance_date,
        status: input.status,
        marked_by: input.marked_by,
        note: input.note ?? null,
      },
      { onConflict: 'employee_id,attendance_date' }
    )
    .select()
    .single();

  if (error || !data) {
    return upsertLocal(true);
  }

  return { log: data as AttendanceLog, source: 'supabase' };
}

export async function bulkMarkAttendance(inputs: AttendanceInput[]): Promise<{
  logs: AttendanceLog[];
  source: 'supabase' | 'local';
  tableMissing?: boolean;
}> {
  if (inputs.length === 0) return { logs: [], source: 'supabase' };
  const supabase = getSupabaseClient();

  const bulkLocal = (tableMissing = false) => {
    const current = readLocalAttendanceLogs();
    const now = new Date().toISOString();
    const map = new Map(
      current.map((l) => [`${l.employee_id}__${l.attendance_date}`, l])
    );
    const savedList: AttendanceLog[] = [];
    for (const input of inputs) {
      const key = `${input.employee_id}__${input.attendance_date}`;
      const prev = map.get(key);
      const saved: AttendanceLog = prev
        ? { ...prev, ...input, updated_at: now }
        : {
            id: `att-${input.employee_id}-${input.attendance_date}`,
            ...input,
            created_at: now,
            updated_at: now,
          };
      map.set(key, saved);
      savedList.push(saved);
    }
    writeLocalAttendanceLogs(Array.from(map.values()));
    return { logs: savedList, source: 'local' as const, tableMissing };
  };

  if (!supabase) return bulkLocal(false);

  const { data, error } = await supabase
    .from('attendance_logs')
    .upsert(
      inputs.map((input) => ({
        employee_id: input.employee_id,
        employee_name: input.employee_name,
        attendance_date: input.attendance_date,
        status: input.status,
        marked_by: input.marked_by,
        note: input.note ?? null,
      })),
      { onConflict: 'employee_id,attendance_date' }
    )
    .select();

  if (error || !data) {
    return bulkLocal(true);
  }

  return { logs: data as AttendanceLog[], source: 'supabase' };
}
