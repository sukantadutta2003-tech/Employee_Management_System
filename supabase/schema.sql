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

-- 3. Seed 20 Crystal Group employees (reviews table starts empty; manager submits reviews directly in the app)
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
