-- Crystal Group — Crystal People (Lite)
-- Run this entire script once in your Supabase Dashboard -> SQL Editor -> New Query

-- 1. Employees table (20-person Crystal Group Cold Chain team)
create table if not exists public.employees (
  id text primary key,
  name text not null,
  role_title text not null,
  department text not null,
  email text not null unique,
  avatar_initials text not null,
  created_at timestamptz not null default now()
);

-- 2. Monthly Reviews table (one row per monthly review: score, comment, employee, timestamp)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null references public.employees(id) on delete cascade,
  employee_name text not null,
  manager_name text not null default 'Vikram Mehta',
  review_month text not null check (review_month ~ '^\d{4}-\d{2}$'),
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance smallint not null check (attendance between 1 and 5),
  teamwork smallint not null check (teamwork between 1 and 5),
  overall_score numeric(3,2) generated always as ((output_quality + attendance + teamwork) / 3.0) stored,
  comment text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, review_month)
);

create index if not exists idx_reviews_employee_month
  on public.reviews (employee_id, review_month desc);

create index if not exists idx_reviews_month
  on public.reviews (review_month desc, created_at desc);

-- Auto-update updated_at timestamp on edit
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
before update on public.reviews
for each row
execute function public.set_updated_at();

-- Prototype RLS policies (hardcoded login mode, no Supabase Auth required)
alter table public.employees enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "prototype_employees_all" on public.employees;
create policy "prototype_employees_all"
  on public.employees
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "prototype_reviews_all" on public.reviews;
create policy "prototype_reviews_all"
  on public.reviews
  for all
  to anon, authenticated
  using (true)
  with check (true);

-- 2b. Daily Attendance Logs table (only manager marks Present / Late / Absent per day)
create table if not exists public.attendance_logs (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null references public.employees(id) on delete cascade,
  employee_name text not null,
  attendance_date date not null,
  status text not null check (status in ('present', 'late', 'absent')),
  marked_by text not null default 'Vikram Mehta',
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, attendance_date)
);

create index if not exists idx_attendance_emp_date
  on public.attendance_logs (employee_id, attendance_date desc);

create index if not exists idx_attendance_date
  on public.attendance_logs (attendance_date desc);

drop trigger if exists trg_attendance_updated_at on public.attendance_logs;
create trigger trg_attendance_updated_at
before update on public.attendance_logs
for each row
execute function public.set_updated_at();

alter table public.attendance_logs enable row level security;

drop policy if exists "prototype_attendance_all" on public.attendance_logs;
create policy "prototype_attendance_all"
  on public.attendance_logs
  for all
  to anon, authenticated
  using (true)
  with check (true);

-- 3. Seed 20 Crystal Group employees
insert into public.employees (id, name, role_title, department, email, avatar_initials)
values
  ('emp-01', 'Aarav Sharma', 'Cold Storage Supervisor', 'Cold Storage', 'aarav.sharma@crystalgroup.in', 'AS'),
  ('emp-02', 'Priya Nair', 'QA & Temp Compliance Lead', 'Quality & Compliance', 'priya.nair@crystalgroup.in', 'PN'),
  ('emp-03', 'Rohan Kulkarni', 'Reefer Fleet Coordinator', 'Logistics & Fleet', 'rohan.kulkarni@crystalgroup.in', 'RK'),
  ('emp-04', 'Sneha Verma', 'Inventory Control Specialist', 'Cold Storage', 'sneha.verma@crystalgroup.in', 'SV'),
  ('emp-05', 'Karan Patel', 'Refrigeration Technician', 'Facility Ops', 'karan.patel@crystalgroup.in', 'KP'),
  ('emp-06', 'Ananya Iyer', 'Dispatch & Route Planner', 'Logistics & Fleet', 'ananya.iyer@crystalgroup.in', 'AI'),
  ('emp-07', 'Devraj Singh', 'Night Shift Dock Lead', 'Cold Storage', 'devraj.singh@crystalgroup.in', 'DS'),
  ('emp-08', 'Meera Krishnan', 'Food Safety Auditor', 'Quality & Compliance', 'meera.krishnan@crystalgroup.in', 'MK'),
  ('emp-09', 'Arjun Malhotra', 'HVAC & Chiller Engineer', 'Facility Ops', 'arjun.malhotra@crystalgroup.in', 'AM'),
  ('emp-10', 'Nisha Gupta', 'Pharma Cold-Chain Analyst', 'Quality & Compliance', 'nisha.gupta@crystalgroup.in', 'NG'),
  ('emp-11', 'Siddharth Rao', 'Last-Mile Fleet Lead', 'Logistics & Fleet', 'siddharth.rao@crystalgroup.in', 'SR'),
  ('emp-12', 'Kavita Joshi', 'Warehouse Billing Coordinator', 'Cold Storage', 'kavita.joshi@crystalgroup.in', 'KJ'),
  ('emp-13', 'Vivek Deshmukh', 'Forklift & Bay Operator', 'Cold Storage', 'vivek.deshmukh@crystalgroup.in', 'VD'),
  ('emp-14', 'Pooja Menon', 'Client SLA Coordinator', 'Logistics & Fleet', 'pooja.menon@crystalgroup.in', 'PM'),
  ('emp-15', 'Harshvardhan Tiwari', 'Backup Generator Tech', 'Facility Ops', 'harsh.tiwari@crystalgroup.in', 'HT'),
  ('emp-16', 'Ritika Chatterjee', 'IoT Sensor Ops Analyst', 'Quality & Compliance', 'ritika.c@crystalgroup.in', 'RC'),
  ('emp-17', 'Manish Yadav', 'Loading Bay Supervisor', 'Cold Storage', 'manish.yadav@crystalgroup.in', 'MY'),
  ('emp-18', 'Divya Bansal', 'Vendor & Carrier Liaison', 'Logistics & Fleet', 'divya.bansal@crystalgroup.in', 'DB'),
  ('emp-19', 'Nikhil Kapoor', 'Preventive Maintenance Tech', 'Facility Ops', 'nikhil.kapoor@crystalgroup.in', 'NK'),
  ('emp-20', 'Tanvi Deshpande', 'Shift Operations Planner', 'Cold Storage', 'tanvi.deshpande@crystalgroup.in', 'TD')
on conflict (id) do update set
  name = excluded.name,
  role_title = excluded.role_title,
  department = excluded.department,
  email = excluded.email,
  avatar_initials = excluded.avatar_initials;

-- 4. Seed previous two months of review history (Oct 2026 & Nov 2026 only; Dec 2026 left open for the manager)
insert into public.reviews (
  employee_id, employee_name, manager_name, review_month,
  output_quality, attendance, teamwork, comment, created_at
)
values
  -- October 2026
  ('emp-01', 'Aarav Sharma', 'Vikram Mehta', '2026-10', 4, 5, 4, 'Maintained zero temperature excursions in Zone B throughout October. Clear shift handovers to the night crew.', '2026-10-30T10:15:00Z'),
  ('emp-02', 'Priya Nair', 'Vikram Mehta', '2026-10', 5, 5, 5, 'Completed all 42 pharma cold-chain audits ahead of schedule and mentored two junior inspectors on calibration logs.', '2026-10-30T10:30:00Z'),
  ('emp-03', 'Rohan Kulkarni', 'Vikram Mehta', '2026-10', 4, 3, 4, 'Strong route optimization on Pune-Mumbai corridor, though arrived late to two Monday 7 AM dispatch huddles.', '2026-10-30T10:45:00Z'),
  ('emp-04', 'Sneha Verma', 'Vikram Mehta', '2026-10', 4, 4, 4, 'Cycle count accuracy reached 99.4%. Could speak up earlier when pallet staging runs behind schedule.', '2026-10-30T11:00:00Z'),
  ('emp-05', 'Karan Patel', 'Vikram Mehta', '2026-10', 5, 4, 4, 'Diagnosed Chiller-3 pressure drift before it triggered a fault alarm. Solid coordination with QA.', '2026-10-30T11:15:00Z'),
  ('emp-06', 'Ananya Iyer', 'Vikram Mehta', '2026-10', 4, 5, 5, 'Zero missed dispatch windows and calm handling of festival-week surge bookings across partner carriers.', '2026-10-30T11:30:00Z'),
  ('emp-07', 'Devraj Singh', 'Vikram Mehta', '2026-10', 3, 3, 4, 'Dock turnaround slowed on high-volume nights; two late clock-ins impacted 10 PM shift briefings.', '2026-10-30T11:45:00Z'),
  ('emp-08', 'Meera Krishnan', 'Vikram Mehta', '2026-10', 5, 5, 4, 'Detailed CAPA documentation passed external client audit with zero non-conformities.', '2026-10-30T12:00:00Z'),
  ('emp-09', 'Arjun Malhotra', 'Vikram Mehta', '2026-10', 4, 4, 3, 'Technically thorough on compressor servicing, but maintenance tickets need clearer updates for ops leads.', '2026-10-30T12:15:00Z'),
  ('emp-10', 'Nisha Gupta', 'Vikram Mehta', '2026-10', 4, 5, 4, 'Reliable daily excursion reports and proactive escalation of lane-3 packaging delays.', '2026-10-30T12:30:00Z'),
  ('emp-11', 'Siddharth Rao', 'Vikram Mehta', '2026-10', 4, 4, 5, 'Covered two unplanned driver absences smoothly and kept last-mile on-time rate above 96%.', '2026-10-30T12:45:00Z'),
  ('emp-12', 'Kavita Joshi', 'Vikram Mehta', '2026-10', 4, 4, 4, 'Monthly invoicing closed cleanly by the 28th with fewer credit-note revisions.', '2026-10-30T13:00:00Z'),
  ('emp-13', 'Vivek Deshmukh', 'Vikram Mehta', '2026-10', 4, 4, 4, 'Safe forklift operation across frozen bays with zero rack-clip incidents in October.', '2026-10-30T13:15:00Z'),
  ('emp-14', 'Pooja Menon', 'Vikram Mehta', '2026-10', 5, 4, 5, 'Proactive client status updates during monsoon highway diversions kept SLA score at 98%.', '2026-10-30T13:30:00Z'),
  ('emp-15', 'Harshvardhan Tiwari', 'Vikram Mehta', '2026-10', 4, 4, 4, 'Completed weekly DG load-bank tests on schedule; logbook notes were clear and complete.', '2026-10-30T13:45:00Z'),
  ('emp-16', 'Ritika Chatterjee', 'Vikram Mehta', '2026-10', 4, 5, 4, 'Flagged two drifting reefers early via telemetry alerts before cargo loading.', '2026-10-30T14:00:00Z'),
  ('emp-17', 'Manish Yadav', 'Vikram Mehta', '2026-10', 3, 4, 4, 'Steady bay supervision, though dock-door seal checks need tighter verification before departure.', '2026-10-30T14:15:00Z'),
  ('emp-18', 'Divya Bansal', 'Vikram Mehta', '2026-10', 4, 4, 5, 'Onboarded two regional backup carriers ahead of festive peak with full thermal compliance docs.', '2026-10-30T14:30:00Z'),
  ('emp-19', 'Nikhil Kapoor', 'Vikram Mehta', '2026-10', 4, 3, 4, 'Solid evaporator coil servicing, though arrived late to two early-morning preventive checks.', '2026-10-30T14:45:00Z'),
  ('emp-20', 'Tanvi Deshpande', 'Vikram Mehta', '2026-10', 5, 5, 4, 'Balanced shift rosters accurately during peak inbound weeks with minimal overtime spikes.', '2026-10-30T15:00:00Z'),

  -- November 2026
  ('emp-01', 'Aarav Sharma', 'Vikram Mehta', '2026-11', 5, 5, 5, 'Rolled out the new blast-freezer checklist across all three bays and trained new operators with patience.', '2026-11-29T10:15:00Z'),
  ('emp-02', 'Priya Nair', 'Vikram Mehta', '2026-11', 5, 4, 5, 'Led the mock recall drill in 38 minutes—our fastest benchmark this year. One approved personal leave day.', '2026-11-29T10:30:00Z'),
  ('emp-03', 'Rohan Kulkarni', 'Vikram Mehta', '2026-11', 4, 4, 4, 'Punctuality improved noticeably this month—only one minor delay and strong pre-trip reefer checks.', '2026-11-29T10:45:00Z'),
  ('emp-04', 'Sneha Verma', 'Vikram Mehta', '2026-11', 5, 5, 4, 'Eliminated SKU misplacements in Rack D and flagged slow-moving dairy stock before expiry risk.', '2026-11-29T11:00:00Z'),
  ('emp-05', 'Karan Patel', 'Vikram Mehta', '2026-11', 4, 4, 5, 'Helped facility team complete condenser cleaning over a weekend maintenance window without downtime.', '2026-11-29T11:15:00Z'),
  ('emp-06', 'Ananya Iyer', 'Vikram Mehta', '2026-11', 5, 5, 5, 'Cut empty-return miles by 11% through better backhaul pairing and transparent carrier communication.', '2026-11-29T11:30:00Z'),
  ('emp-07', 'Devraj Singh', 'Vikram Mehta', '2026-11', 3, 2, 3, 'Three unscheduled absences in November forced last-minute supervisor coverage. Need a stable shift routine.', '2026-11-29T11:45:00Z'),
  ('emp-08', 'Meera Krishnan', 'Vikram Mehta', '2026-11', 5, 5, 5, 'Partnered closely with dispatch to verify thermal seal logs before every long-haul departure.', '2026-11-29T12:00:00Z'),
  ('emp-09', 'Arjun Malhotra', 'Vikram Mehta', '2026-11', 4, 4, 4, 'Ticket handoffs improved this month; clear root-cause notes on Dock 2 air-curtain repair.', '2026-11-29T12:15:00Z'),
  ('emp-10', 'Nisha Gupta', 'Vikram Mehta', '2026-11', 5, 5, 4, 'Automated weekly vaccine-lane summary sheet, saving QA 3 hours every Friday.', '2026-11-29T12:30:00Z'),
  ('emp-11', 'Siddharth Rao', 'Vikram Mehta', '2026-11', 4, 3, 4, 'Delivery SLA stayed high, though two morning check-in calls started late during peak traffic.', '2026-11-29T12:45:00Z'),
  ('emp-12', 'Kavita Joshi', 'Vikram Mehta', '2026-11', 4, 5, 4, 'Zero billing disputes on key frozen-food accounts and prompt support to client SLA queries.', '2026-11-29T13:00:00Z'),
  ('emp-13', 'Vivek Deshmukh', 'Vikram Mehta', '2026-11', 4, 5, 5, 'Always quick to assist teammates during peak dock arrivals; improved pallet staging speed.', '2026-11-29T13:15:00Z'),
  ('emp-14', 'Pooja Menon', 'Vikram Mehta', '2026-11', 5, 5, 5, 'Zero missed SLA escalations and seamless coordination with QA on client temperature reports.', '2026-11-29T13:30:00Z'),
  ('emp-15', 'Harshvardhan Tiwari', 'Vikram Mehta', '2026-11', 5, 4, 4, 'Handled a 12-minute grid outage switchover seamlessly with zero cold-room temperature drift.', '2026-11-29T13:45:00Z'),
  ('emp-16', 'Ritika Chatterjee', 'Vikram Mehta', '2026-11', 5, 5, 4, 'Reduced false-positive sensor alerts by recalibrating threshold windows across Zone A.', '2026-11-29T14:00:00Z'),
  ('emp-17', 'Manish Yadav', 'Vikram Mehta', '2026-11', 4, 4, 4, 'Dock-door seal compliance reached 100% this month following October coaching.', '2026-11-29T14:15:00Z'),
  ('emp-18', 'Divya Bansal', 'Vikram Mehta', '2026-11', 4, 5, 5, 'Resolved carrier detention disputes constructively and kept fleet availability at 99%.', '2026-11-29T14:30:00Z'),
  ('emp-19', 'Nikhil Kapoor', 'Vikram Mehta', '2026-11', 4, 4, 4, 'Punctuality improved in November and preventive work orders closed ahead of due dates.', '2026-11-29T14:45:00Z'),
  ('emp-20', 'Tanvi Deshpande', 'Vikram Mehta', '2026-11', 5, 5, 5, 'Published next-month shift rosters a week early and accommodated cross-training requests smoothly.', '2026-11-29T15:00:00Z')
on conflict (employee_id, review_month) do nothing;

-- 5. Seed Oct 2026 (27 working days Mon-Sat) & Nov 2026 (25 working days Mon-Sat) daily attendance
-- (Dec 2026 is left open for the manager to mark daily attendance directly in the app)
with working_days as (
  select d::date as att_date,
         to_char(d::date, 'YYYY-MM') as ym,
         row_number() over (partition by to_char(d::date, 'YYYY-MM') order by d::date) - 1 as day_idx
  from generate_series('2026-10-01'::date, '2026-11-30'::date, '1 day'::interval) as d
  where extract(dow from d) <> 0
)
insert into public.attendance_logs (employee_id, employee_name, attendance_date, status, marked_by)
select
  e.id,
  e.name,
  w.att_date,
  case
    when w.ym = '2026-10' and (
      (e.id = 'emp-03' and w.day_idx = 20) or
      (e.id = 'emp-04' and w.day_idx = 8) or
      (e.id = 'emp-05' and w.day_idx = 12) or
      (e.id = 'emp-07' and w.day_idx in (6, 17, 23)) or
      (e.id = 'emp-09' and w.day_idx = 15) or
      (e.id = 'emp-11' and w.day_idx = 9) or
      (e.id = 'emp-12' and w.day_idx = 5) or
      (e.id = 'emp-13' and w.day_idx = 10) or
      (e.id = 'emp-14' and w.day_idx = 13) or
      (e.id = 'emp-15' and w.day_idx = 7) or
      (e.id = 'emp-17' and w.day_idx = 4) or
      (e.id = 'emp-18' and w.day_idx = 11) or
      (e.id = 'emp-19' and w.day_idx = 22)
    ) then 'absent'
    when w.ym = '2026-10' and (
      (e.id = 'emp-03' and w.day_idx in (3, 14)) or
      (e.id = 'emp-04' and w.day_idx = 19) or
      (e.id = 'emp-07' and w.day_idx in (2, 11)) or
      (e.id = 'emp-09' and w.day_idx = 22) or
      (e.id = 'emp-11' and w.day_idx = 18) or
      (e.id = 'emp-12' and w.day_idx = 21) or
      (e.id = 'emp-13' and w.day_idx = 24) or
      (e.id = 'emp-15' and w.day_idx = 16) or
      (e.id = 'emp-17' and w.day_idx = 25) or
      (e.id = 'emp-18' and w.day_idx = 19) or
      (e.id = 'emp-19' and w.day_idx in (5, 13))
    ) then 'late'
    when w.ym = '2026-11' and (
      (e.id = 'emp-02' and w.day_idx = 14) or
      (e.id = 'emp-03' and w.day_idx = 18) or
      (e.id = 'emp-05' and w.day_idx = 9) or
      (e.id = 'emp-07' and w.day_idx in (4, 12, 19)) or
      (e.id = 'emp-09' and w.day_idx = 11) or
      (e.id = 'emp-11' and w.day_idx = 21) or
      (e.id = 'emp-15' and w.day_idx = 8) or
      (e.id = 'emp-17' and w.day_idx = 6) or
      (e.id = 'emp-19' and w.day_idx = 10)
    ) then 'absent'
    when w.ym = '2026-11' and (
      (e.id = 'emp-03' and w.day_idx = 6) or
      (e.id = 'emp-05' and w.day_idx = 20) or
      (e.id = 'emp-07' and w.day_idx in (7, 22)) or
      (e.id = 'emp-09' and w.day_idx = 16) or
      (e.id = 'emp-11' and w.day_idx in (5, 15)) or
      (e.id = 'emp-15' and w.day_idx = 17) or
      (e.id = 'emp-17' and w.day_idx = 14) or
      (e.id = 'emp-19' and w.day_idx = 23)
    ) then 'late'
    else 'present'
  end,
  'Vikram Mehta'
from public.employees e
cross join working_days w
on conflict (employee_id, attendance_date) do nothing;
