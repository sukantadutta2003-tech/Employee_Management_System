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

-- 4. Seed realistic monthly check-in history (Oct 2026, Nov 2026, and partial Dec 2026)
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

  -- December 2026 (14 of 20 completed so manager has 6 pending check-ins to demo live!)
  ('emp-01', 'Aarav Sharma', 'Vikram Mehta', '2026-12', 5, 5, 5, 'Consistent benchmark performance in Cold Storage. Zero thermal alarms during high-humidity December week.', '2026-12-16T09:20:00Z'),
  ('emp-02', 'Priya Nair', 'Vikram Mehta', '2026-12', 5, 5, 5, 'Outstanding leadership during Q4 client quality review; every corrective log verified and signed off.', '2026-12-16T09:40:00Z'),
  ('emp-03', 'Rohan Kulkarni', 'Vikram Mehta', '2026-12', 4, 5, 4, 'Zero missed 7 AM huddles in December. Great turnaround from October punctuality coaching.', '2026-12-16T10:00:00Z'),
  ('emp-04', 'Sneha Verma', 'Vikram Mehta', '2026-12', 4, 5, 5, 'Fast cross-dock verification and supportive collaboration with night-shift receivers.', '2026-12-16T10:25:00Z'),
  ('emp-05', 'Karan Patel', 'Vikram Mehta', '2026-12', 5, 4, 4, 'Resolved glycol loop valve issue within 45 minutes of alert. Strong diagnostic precision.', '2026-12-16T11:10:00Z'),
  ('emp-06', 'Ananya Iyer', 'Vikram Mehta', '2026-12', 5, 5, 5, 'Handled winter fog rerouting smoothly with zero spoiled-load claims across 90+ dispatches.', '2026-12-16T11:30:00Z'),
  ('emp-07', 'Devraj Singh', 'Vikram Mehta', '2026-12', 4, 3, 4, 'Dock speed improved to 34 min avg turnaround; attendance is stabilizing (one late arrival due to transit).', '2026-12-17T08:50:00Z'),
  ('emp-08', 'Meera Krishnan', 'Vikram Mehta', '2026-12', 5, 5, 5, 'Prepared full 2026 compliance binder early and coached bay leads on swab-test protocols.', '2026-12-17T09:15:00Z'),
  ('emp-09', 'Arjun Malhotra', 'Vikram Mehta', '2026-12', 4, 4, 4, 'Steady preventive maintenance execution; keep partnering with Aarav on Zone C defrost timing.', '2026-12-17T09:45:00Z'),
  ('emp-10', 'Nisha Gupta', 'Vikram Mehta', '2026-12', 5, 5, 5, 'Zero excursion misses on priority biologics shipments and proactive alert tuning with IoT team.', '2026-12-17T10:10:00Z'),
  ('emp-11', 'Siddharth Rao', 'Vikram Mehta', '2026-12', 4, 4, 5, 'Strong team morale among drivers and improved morning huddle punctuality in December.', '2026-12-17T11:00:00Z'),
  ('emp-12', 'Kavita Joshi', 'Vikram Mehta', '2026-12', 4, 5, 4, 'Accurate year-end reconciliation and fast turnaround on cold-storage detention invoices.', '2026-12-17T11:30:00Z'),
  ('emp-13', 'Vivek Deshmukh', 'Vikram Mehta', '2026-12', 4, 4, 5, 'Zero pallet damage incidents this month and always quick to assist teammates during peak dock arrivals.', '2026-12-17T14:05:00Z'),
  ('emp-14', 'Pooja Menon', 'Vikram Mehta', '2026-12', 5, 4, 5, 'Proactively sent delay advisories during fog disruptions; client CSAT stayed above 98%.', '2026-12-17T15:20:00Z')
on conflict (employee_id, review_month) do nothing;
