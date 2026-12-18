import { AttendanceLog, AttendanceStatus, Employee, Review, SessionUser } from '@/types/crystal';
import { getWorkingDatesInMonth } from '@/lib/attendance';

export const HARDCODED_MANAGER: SessionUser = {
  id: 'mgr-01',
  name: 'Vikram Mehta',
  role: 'manager',
  email: 'vikram.mehta@crystalgroup.in',
  title: 'Operations Manager — Cold Chain',
  department: 'Management',
  avatar_initials: 'VM',
};

export const SEED_EMPLOYEES: Employee[] = [
  { id: 'emp-01', name: 'Aarav Sharma', role_title: 'Cold Storage Supervisor', department: 'Cold Storage', email: 'aarav.sharma@crystalgroup.in', avatar_initials: 'AS' },
  { id: 'emp-02', name: 'Priya Nair', role_title: 'QA & Temp Compliance Lead', department: 'Quality & Compliance', email: 'priya.nair@crystalgroup.in', avatar_initials: 'PN' },
  { id: 'emp-03', name: 'Rohan Kulkarni', role_title: 'Reefer Fleet Coordinator', department: 'Logistics & Fleet', email: 'rohan.kulkarni@crystalgroup.in', avatar_initials: 'RK' },
  { id: 'emp-04', name: 'Sneha Verma', role_title: 'Inventory Control Specialist', department: 'Cold Storage', email: 'sneha.verma@crystalgroup.in', avatar_initials: 'SV' },
  { id: 'emp-05', name: 'Karan Patel', role_title: 'Refrigeration Technician', department: 'Facility Ops', email: 'karan.patel@crystalgroup.in', avatar_initials: 'KP' },
  { id: 'emp-06', name: 'Ananya Iyer', role_title: 'Dispatch & Route Planner', department: 'Logistics & Fleet', email: 'ananya.iyer@crystalgroup.in', avatar_initials: 'AI' },
  { id: 'emp-07', name: 'Devraj Singh', role_title: 'Night Shift Dock Lead', department: 'Cold Storage', email: 'devraj.singh@crystalgroup.in', avatar_initials: 'DS' },
  { id: 'emp-08', name: 'Meera Krishnan', role_title: 'Food Safety Auditor', department: 'Quality & Compliance', email: 'meera.krishnan@crystalgroup.in', avatar_initials: 'MK' },
  { id: 'emp-09', name: 'Arjun Malhotra', role_title: 'HVAC & Chiller Engineer', department: 'Facility Ops', email: 'arjun.malhotra@crystalgroup.in', avatar_initials: 'AM' },
  { id: 'emp-10', name: 'Nisha Gupta', role_title: 'Pharma Cold-Chain Analyst', department: 'Quality & Compliance', email: 'nisha.gupta@crystalgroup.in', avatar_initials: 'NG' },
  { id: 'emp-11', name: 'Siddharth Rao', role_title: 'Last-Mile Fleet Lead', department: 'Logistics & Fleet', email: 'siddharth.rao@crystalgroup.in', avatar_initials: 'SR' },
  { id: 'emp-12', name: 'Kavita Joshi', role_title: 'Warehouse Billing Coordinator', department: 'Cold Storage', email: 'kavita.joshi@crystalgroup.in', avatar_initials: 'KJ' },
  { id: 'emp-13', name: 'Vivek Deshmukh', role_title: 'Forklift & Bay Operator', department: 'Cold Storage', email: 'vivek.deshmukh@crystalgroup.in', avatar_initials: 'VD' },
  { id: 'emp-14', name: 'Pooja Menon', role_title: 'Client SLA Coordinator', department: 'Logistics & Fleet', email: 'pooja.menon@crystalgroup.in', avatar_initials: 'PM' },
  { id: 'emp-15', name: 'Harshvardhan Tiwari', role_title: 'Backup Generator Tech', department: 'Facility Ops', email: 'harsh.tiwari@crystalgroup.in', avatar_initials: 'HT' },
  { id: 'emp-16', name: 'Ritika Chatterjee', role_title: 'IoT Sensor Ops Analyst', department: 'Quality & Compliance', email: 'ritika.c@crystalgroup.in', avatar_initials: 'RC' },
  { id: 'emp-17', name: 'Manish Yadav', role_title: 'Loading Bay Supervisor', department: 'Cold Storage', email: 'manish.yadav@crystalgroup.in', avatar_initials: 'MY' },
  { id: 'emp-18', name: 'Divya Bansal', role_title: 'Vendor & Carrier Liaison', department: 'Logistics & Fleet', email: 'divya.bansal@crystalgroup.in', avatar_initials: 'DB' },
  { id: 'emp-19', name: 'Nikhil Kapoor', role_title: 'Preventive Maintenance Tech', department: 'Facility Ops', email: 'nikhil.kapoor@crystalgroup.in', avatar_initials: 'NK' },
  { id: 'emp-20', name: 'Tanvi Deshpande', role_title: 'Shift Operations Planner', department: 'Cold Storage', email: 'tanvi.deshpande@crystalgroup.in', avatar_initials: 'TD' },
];

export function employeeToSessionUser(emp: Employee): SessionUser {
  return {
    id: emp.id,
    name: emp.name,
    role: 'employee',
    email: emp.email,
    title: emp.role_title,
    department: emp.department,
    avatar_initials: emp.avatar_initials,
  };
}

function makeReview(
  id: string,
  employee_id: string,
  employee_name: string,
  review_month: string,
  output_quality: number,
  attendance: number,
  teamwork: number,
  comment: string,
  created_at: string
): Review {
  return {
    id,
    employee_id,
    employee_name,
    manager_name: HARDCODED_MANAGER.name,
    review_month,
    output_quality,
    attendance,
    teamwork,
    overall_score: Number(((output_quality + attendance + teamwork) / 3).toFixed(2)),
    comment,
    created_at,
    updated_at: created_at,
  };
}

// Previous two months of review history (Oct 2026 & Nov 2026 only; Dec 2026 is left open for the manager)
export const SEED_REVIEWS: Review[] = [
  makeReview('seed-oct-01', 'emp-01', 'Aarav Sharma', '2026-10', 4, 5, 4, 'Maintained zero temperature excursions in Zone B throughout October. Clear shift handovers to the night crew.', '2026-10-30T10:15:00Z'),
  makeReview('seed-oct-02', 'emp-02', 'Priya Nair', '2026-10', 5, 5, 5, 'Completed all 42 pharma cold-chain audits ahead of schedule and mentored two junior inspectors on calibration logs.', '2026-10-30T10:30:00Z'),
  makeReview('seed-oct-03', 'emp-03', 'Rohan Kulkarni', '2026-10', 4, 3, 4, 'Strong route optimization on Pune-Mumbai corridor, though arrived late to two Monday 7 AM dispatch huddles.', '2026-10-30T10:45:00Z'),
  makeReview('seed-oct-04', 'emp-04', 'Sneha Verma', '2026-10', 4, 4, 4, 'Cycle count accuracy reached 99.4%. Could speak up earlier when pallet staging runs behind schedule.', '2026-10-30T11:00:00Z'),
  makeReview('seed-oct-05', 'emp-05', 'Karan Patel', '2026-10', 5, 4, 4, 'Diagnosed Chiller-3 pressure drift before it triggered a fault alarm. Solid coordination with QA.', '2026-10-30T11:15:00Z'),
  makeReview('seed-oct-06', 'emp-06', 'Ananya Iyer', '2026-10', 4, 5, 5, 'Zero missed dispatch windows and calm handling of festival-week surge bookings across partner carriers.', '2026-10-30T11:30:00Z'),
  makeReview('seed-oct-07', 'emp-07', 'Devraj Singh', '2026-10', 3, 3, 4, 'Dock turnaround slowed on high-volume nights; two late clock-ins impacted 10 PM shift briefings.', '2026-10-30T11:45:00Z'),
  makeReview('seed-oct-08', 'emp-08', 'Meera Krishnan', '2026-10', 5, 5, 4, 'Detailed CAPA documentation passed external client audit with zero non-conformities.', '2026-10-30T12:00:00Z'),
  makeReview('seed-oct-09', 'emp-09', 'Arjun Malhotra', '2026-10', 4, 4, 3, 'Technically thorough on compressor servicing, but maintenance tickets need clearer updates for ops leads.', '2026-10-30T12:15:00Z'),
  makeReview('seed-oct-10', 'emp-10', 'Nisha Gupta', '2026-10', 4, 5, 4, 'Reliable daily excursion reports and proactive escalation of lane-3 packaging delays.', '2026-10-30T12:30:00Z'),
  makeReview('seed-oct-11', 'emp-11', 'Siddharth Rao', '2026-10', 4, 4, 5, 'Covered two unplanned driver absences smoothly and kept last-mile on-time rate above 96%.', '2026-10-30T12:45:00Z'),
  makeReview('seed-oct-12', 'emp-12', 'Kavita Joshi', '2026-10', 4, 4, 4, 'Monthly invoicing closed cleanly by the 28th with fewer credit-note revisions.', '2026-10-30T13:00:00Z'),
  makeReview('seed-oct-13', 'emp-13', 'Vivek Deshmukh', '2026-10', 4, 4, 4, 'Safe forklift operation across frozen bays with zero rack-clip incidents in October.', '2026-10-30T13:15:00Z'),
  makeReview('seed-oct-14', 'emp-14', 'Pooja Menon', '2026-10', 5, 4, 5, 'Proactive client status updates during monsoon highway diversions kept SLA score at 98%.', '2026-10-30T13:30:00Z'),
  makeReview('seed-oct-15', 'emp-15', 'Harshvardhan Tiwari', '2026-10', 4, 4, 4, 'Completed weekly DG load-bank tests on schedule; logbook notes were clear and complete.', '2026-10-30T13:45:00Z'),
  makeReview('seed-oct-16', 'emp-16', 'Ritika Chatterjee', '2026-10', 4, 5, 4, 'Flagged two drifting reefers early via telemetry alerts before cargo loading.', '2026-10-30T14:00:00Z'),
  makeReview('seed-oct-17', 'emp-17', 'Manish Yadav', '2026-10', 3, 4, 4, 'Steady bay supervision, though dock-door seal checks need tighter verification before departure.', '2026-10-30T14:15:00Z'),
  makeReview('seed-oct-18', 'emp-18', 'Divya Bansal', '2026-10', 4, 4, 5, 'Onboarded two regional backup carriers ahead of festive peak with full thermal compliance docs.', '2026-10-30T14:30:00Z'),
  makeReview('seed-oct-19', 'emp-19', 'Nikhil Kapoor', '2026-10', 4, 3, 4, 'Solid evaporator coil servicing, though arrived late to two early-morning preventive checks.', '2026-10-30T14:45:00Z'),
  makeReview('seed-oct-20', 'emp-20', 'Tanvi Deshpande', '2026-10', 5, 5, 4, 'Balanced shift rosters accurately during peak inbound weeks with minimal overtime spikes.', '2026-10-30T15:00:00Z'),

  makeReview('seed-nov-01', 'emp-01', 'Aarav Sharma', '2026-11', 5, 5, 5, 'Rolled out the new blast-freezer checklist across all three bays and trained new operators with patience.', '2026-11-29T10:15:00Z'),
  makeReview('seed-nov-02', 'emp-02', 'Priya Nair', '2026-11', 5, 4, 5, 'Led the mock recall drill in 38 minutes—our fastest benchmark this year. One approved personal leave day.', '2026-11-29T10:30:00Z'),
  makeReview('seed-nov-03', 'emp-03', 'Rohan Kulkarni', '2026-11', 4, 4, 4, 'Punctuality improved noticeably this month—only one minor delay and strong pre-trip reefer checks.', '2026-11-29T10:45:00Z'),
  makeReview('seed-nov-04', 'emp-04', 'Sneha Verma', '2026-11', 5, 5, 4, 'Eliminated SKU misplacements in Rack D and flagged slow-moving dairy stock before expiry risk.', '2026-11-29T11:00:00Z'),
  makeReview('seed-nov-05', 'emp-05', 'Karan Patel', '2026-11', 4, 4, 5, 'Helped facility team complete condenser cleaning over a weekend maintenance window without downtime.', '2026-11-29T11:15:00Z'),
  makeReview('seed-nov-06', 'emp-06', 'Ananya Iyer', '2026-11', 5, 5, 5, 'Cut empty-return miles by 11% through better backhaul pairing and transparent carrier communication.', '2026-11-29T11:30:00Z'),
  makeReview('seed-nov-07', 'emp-07', 'Devraj Singh', '2026-11', 3, 2, 3, 'Three unscheduled absences in November forced last-minute supervisor coverage. Need a stable shift routine.', '2026-11-29T11:45:00Z'),
  makeReview('seed-nov-08', 'emp-08', 'Meera Krishnan', '2026-11', 5, 5, 5, 'Partnered closely with dispatch to verify thermal seal logs before every long-haul departure.', '2026-11-29T12:00:00Z'),
  makeReview('seed-nov-09', 'emp-09', 'Arjun Malhotra', '2026-11', 4, 4, 4, 'Ticket handoffs improved this month; clear root-cause notes on Dock 2 air-curtain repair.', '2026-11-29T12:15:00Z'),
  makeReview('seed-nov-10', 'emp-10', 'Nisha Gupta', '2026-11', 5, 5, 4, 'Automated weekly vaccine-lane summary sheet, saving QA 3 hours every Friday.', '2026-11-29T12:30:00Z'),
  makeReview('seed-nov-11', 'emp-11', 'Siddharth Rao', '2026-11', 4, 3, 4, 'Delivery SLA stayed high, though two morning check-in calls started late during peak traffic.', '2026-11-29T12:45:00Z'),
  makeReview('seed-nov-12', 'emp-12', 'Kavita Joshi', '2026-11', 4, 5, 4, 'Zero billing disputes on key frozen-food accounts and prompt support to client SLA queries.', '2026-11-29T13:00:00Z'),
  makeReview('seed-nov-13', 'emp-13', 'Vivek Deshmukh', '2026-11', 4, 5, 5, 'Always quick to assist teammates during peak dock arrivals; improved pallet staging speed.', '2026-11-29T13:15:00Z'),
  makeReview('seed-nov-14', 'emp-14', 'Pooja Menon', '2026-11', 5, 5, 5, 'Zero missed SLA escalations and seamless coordination with QA on client temperature reports.', '2026-11-29T13:30:00Z'),
  makeReview('seed-nov-15', 'emp-15', 'Harshvardhan Tiwari', '2026-11', 5, 4, 4, 'Handled a 12-minute grid outage switchover seamlessly with zero cold-room temperature drift.', '2026-11-29T13:45:00Z'),
  makeReview('seed-nov-16', 'emp-16', 'Ritika Chatterjee', '2026-11', 5, 5, 4, 'Reduced false-positive sensor alerts by recalibrating threshold windows across Zone A.', '2026-11-29T14:00:00Z'),
  makeReview('seed-nov-17', 'emp-17', 'Manish Yadav', '2026-11', 4, 4, 4, 'Dock-door seal compliance reached 100% this month following October coaching.', '2026-11-29T14:15:00Z'),
  makeReview('seed-nov-18', 'emp-18', 'Divya Bansal', '2026-11', 4, 5, 5, 'Resolved carrier detention disputes constructively and kept fleet availability at 99%.', '2026-11-29T14:30:00Z'),
  makeReview('seed-nov-19', 'emp-19', 'Nikhil Kapoor', '2026-11', 4, 4, 4, 'Punctuality improved in November and preventive work orders closed ahead of due dates.', '2026-11-29T14:45:00Z'),
  makeReview('seed-nov-20', 'emp-20', 'Tanvi Deshpande', '2026-11', 5, 5, 5, 'Published next-month shift rosters a week early and accommodated cross-training requests smoothly.', '2026-11-29T15:00:00Z'),
];

// Deterministic Oct 2026 (27 working days) and Nov 2026 (25 working days) attendance patterns
// aligned with each employee's Oct & Nov review attendance scores. Dec 2026 is left open for manager marking.
const OCT_ATTENDANCE_OVERRIDES: Record<string, { late?: number[]; absent?: number[] }> = {
  'emp-03': { late: [3, 14], absent: [20] },
  'emp-04': { absent: [8], late: [19] },
  'emp-05': { absent: [12] },
  'emp-07': { late: [2, 11], absent: [6, 17, 23] },
  'emp-09': { absent: [15], late: [22] },
  'emp-11': { absent: [9], late: [18] },
  'emp-12': { absent: [5], late: [21] },
  'emp-13': { absent: [10], late: [24] },
  'emp-14': { absent: [13] },
  'emp-15': { absent: [7], late: [16] },
  'emp-17': { absent: [4], late: [25] },
  'emp-18': { absent: [11], late: [19] },
  'emp-19': { late: [5, 13], absent: [22] },
};

const NOV_ATTENDANCE_OVERRIDES: Record<string, { late?: number[]; absent?: number[] }> = {
  'emp-02': { absent: [14] },
  'emp-03': { late: [6], absent: [18] },
  'emp-05': { absent: [9], late: [20] },
  'emp-07': { absent: [4, 12, 19], late: [7, 22] },
  'emp-09': { absent: [11], late: [16] },
  'emp-11': { late: [5, 15], absent: [21] },
  'emp-15': { absent: [8], late: [17] },
  'emp-17': { absent: [6], late: [14] },
  'emp-19': { absent: [10], late: [23] },
};

function buildMonthAttendanceSeed(
  month: string,
  overrides: Record<string, { late?: number[]; absent?: number[] }>
): AttendanceLog[] {
  const dates = getWorkingDatesInMonth(month);
  const logs: AttendanceLog[] = [];

  for (const emp of SEED_EMPLOYEES) {
    const pattern = overrides[emp.id] ?? {};
    dates.forEach((date, idx) => {
      let status: AttendanceStatus = 'present';
      if (pattern.absent?.includes(idx)) status = 'absent';
      else if (pattern.late?.includes(idx)) status = 'late';

      const ts = `${date}T13:30:00Z`;
      logs.push({
        id: `seed-att-${emp.id}-${date}`,
        employee_id: emp.id,
        employee_name: emp.name,
        attendance_date: date,
        status,
        marked_by: HARDCODED_MANAGER.name,
        note: null,
        created_at: ts,
        updated_at: ts,
      });
    });
  }
  return logs;
}

export const SEED_ATTENDANCE_LOGS: AttendanceLog[] = [
  ...buildMonthAttendanceSeed('2026-10', OCT_ATTENDANCE_OVERRIDES),
  ...buildMonthAttendanceSeed('2026-11', NOV_ATTENDANCE_OVERRIDES),
];
