import { Employee, Review, SessionUser } from '@/types/crystal';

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

  makeReview('seed-dec-01', 'emp-01', 'Aarav Sharma', '2026-12', 5, 5, 5, 'Consistent benchmark performance in Cold Storage. Zero thermal alarms during high-humidity December week.', '2026-12-16T09:20:00Z'),
  makeReview('seed-dec-02', 'emp-02', 'Priya Nair', '2026-12', 5, 5, 5, 'Outstanding leadership during Q4 client quality review; every corrective log verified and signed off.', '2026-12-16T09:40:00Z'),
  makeReview('seed-dec-03', 'emp-03', 'Rohan Kulkarni', '2026-12', 4, 5, 4, 'Zero missed 7 AM huddles in December. Great turnaround from October punctuality coaching.', '2026-12-16T10:00:00Z'),
  makeReview('seed-dec-04', 'emp-04', 'Sneha Verma', '2026-12', 4, 5, 5, 'Fast cross-dock verification and supportive collaboration with night-shift receivers.', '2026-12-16T10:25:00Z'),
  makeReview('seed-dec-05', 'emp-05', 'Karan Patel', '2026-12', 5, 4, 4, 'Resolved glycol loop valve issue within 45 minutes of alert. Strong diagnostic precision.', '2026-12-16T11:10:00Z'),
  makeReview('seed-dec-06', 'emp-06', 'Ananya Iyer', '2026-12', 5, 5, 5, 'Handled winter fog rerouting smoothly with zero spoiled-load claims across 90+ dispatches.', '2026-12-16T11:30:00Z'),
  makeReview('seed-dec-07', 'emp-07', 'Devraj Singh', '2026-12', 4, 3, 4, 'Dock speed improved to 34 min avg turnaround; attendance is stabilizing (one late arrival due to transit).', '2026-12-17T08:50:00Z'),
  makeReview('seed-dec-08', 'emp-08', 'Meera Krishnan', '2026-12', 5, 5, 5, 'Prepared full 2026 compliance binder early and coached bay leads on swab-test protocols.', '2026-12-17T09:15:00Z'),
  makeReview('seed-dec-09', 'emp-09', 'Arjun Malhotra', '2026-12', 4, 4, 4, 'Steady preventive maintenance execution; keep partnering with Aarav on Zone C defrost timing.', '2026-12-17T09:45:00Z'),
  makeReview('seed-dec-10', 'emp-10', 'Nisha Gupta', '2026-12', 5, 5, 5, 'Zero excursion misses on priority biologics shipments and proactive alert tuning with IoT team.', '2026-12-17T10:10:00Z'),
  makeReview('seed-dec-11', 'emp-11', 'Siddharth Rao', '2026-12', 4, 4, 5, 'Strong team morale among drivers and improved morning huddle punctuality in December.', '2026-12-17T11:00:00Z'),
  makeReview('seed-dec-12', 'emp-12', 'Kavita Joshi', '2026-12', 4, 5, 4, 'Accurate year-end reconciliation and fast turnaround on cold-storage detention invoices.', '2026-12-17T11:30:00Z'),
  makeReview('seed-dec-13', 'emp-13', 'Vivek Deshmukh', '2026-12', 4, 4, 5, 'Zero pallet damage incidents this month and always quick to assist teammates during peak dock arrivals.', '2026-12-17T14:05:00Z'),
  makeReview('seed-dec-14', 'emp-14', 'Pooja Menon', '2026-12', 5, 4, 5, 'Proactively sent delay advisories during fog disruptions; client CSAT stayed above 98%.', '2026-12-17T15:20:00Z'),
];
