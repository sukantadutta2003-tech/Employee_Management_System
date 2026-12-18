# Crystal Group EMS — One-Page Technical Document

**Project:** Crystal Group Monthly Performance Check-In & Daily Attendance Tool (`Crystal Group EMS`)  
**Stack:** Next.js 15 (App Router, React 19, TypeScript), Tailwind CSS v4, Supabase (PostgreSQL), Google Gemini 3 Flash Preview / Groq Llama 3.3 70B (`POST /api/ai`)

---

## 1. Architecture Overview

Crystal Group EMS uses a lightweight, server-assisted client architecture built for zero-backend deployment on Vercel while keeping AI credentials strictly server-side:

- **Frontend (`src/app/page.tsx`, `src/components/*`):**
  - **Hardcoded Role Access (`LoginView`):** Instant role selection for Operations Manager (`Vikram Mehta`) or any of the 20 Crystal Group Cold Chain employees, persisted in `localStorage`.
  - **Manager Workspace (`ManagerDashboard`):** Two integrated tabs:
    1. **Monthly Check-Ins:** Month-scoped scoring cockpit (`1–5` across **Output Quality**, **Attendance**, and **Teamwork**), live overall average preview, team completion KPIs, filterable 20-employee roster (`All` / `Pending` / `Done`) showing monthly attendance totals (`attended/workingDays`), historical check-in context, and inline AI coaching.
    2. **Daily Attendance:** Manager-only daily roll call (`Present`, `Late`, `Absent`) with a **Draft → Submit → Edit** workflow. Late arrivals count toward total days present while tracking punctuality separately, and monthly totals auto-compute a suggested `1–5` Attendance score for monthly check-ins.
  - **Employee Workspace (`EmployeeDashboard`):** Read-only personal view displaying monthly attendance summaries (`Dec`, `Nov`, `Oct`), recent daily attendance marks, chronological monthly feedback timeline, SVG score-momentum sparkline, and an on-demand AI Career & Growth Digest.
- **Database Layer (`src/lib/supabase.ts`, `src/lib/attendance.ts`, `supabase/schema.sql`):**
  - **`employees` table:** 20 Crystal Group Cold Chain team members (`id`, `name`, `role_title`, `department`, `email`, `avatar_initials`).
  - **`reviews` table:** One row per monthly review (`employee_id`, `employee_name`, `manager_name`, `review_month`, `output_quality`, `attendance`, `teamwork`, generated `overall_score`, `comment`, `created_at`, `updated_at`) with `UNIQUE (employee_id, review_month)` for idempotent upserts. Seeded with Oct–Nov 2026 history, leaving Dec 2026 open for live manager submission.
  - **`attendance_logs` table:** One row per employee per date (`employee_id`, `employee_name`, `attendance_date`, `status`, `marked_by`, `created_at`, `updated_at`) with `UNIQUE (employee_id, attendance_date)`. Seeded with Oct–Nov 2026 Mon–Sat working-day records (`27` and `25` working days), leaving Dec 2026 open for daily roll call.
  - **Fallback Safety:** Transparently falls back to `localStorage` if Supabase credentials are absent during local preview.
- **AI Layer (`src/lib/ai.ts`, `src/app/api/ai/route.ts`):**
  - Server-side Next.js Route Handler keeps `GEMINI_API_KEY` / `GROQ_API_KEY` out of browser bundles and enforces structured JSON output (`responseMimeType: "application/json"` on Gemini; `response_format: { type: "json_object" }` on Groq).

---

## 2. Short Note: Why We Used AI This Way & What We Would Improve Next

### Why This AI Design (Value Over Decoration)
Rather than adding a generic "summarize this text" button, AI solves three real operational bottlenecks for a 20-person cold-chain team:

1. **Score-to-Feedback Alignment & Coaching (`mode: "coach"`):** Under operational pressure, managers often enter a low score (e.g., `2/5` Attendance) alongside a vague or overly positive note. **AI Coach & Align** cross-checks the `1–5` scores, actual daily attendance log summary, and prior two months of history against the draft comment, flags score-note mismatches before submission, and drafts respectful, concrete feedback with one measurable next-month focus—without fabricating facts.
2. **Team-Wide Visibility Across 20 Direct Reports (`mode: "team-brief"`):** Scanning 20 separate comment boxes obscures recurring shift or department issues. **Team Pulse Brief** synthesizes all submitted reviews for a selected month into team strengths, operational watchouts, and clickable priority 1:1 follow-ups.
3. **Actionable Employee Growth (`mode: "employee-growth"`):** Employees often struggle to connect monthly check-ins into habits. **AI Career & Growth Digest** synthesizes an employee's chronological timeline into recurring strengths and three practical next-month habits tied to their lowest dimensions.

### What We Would Improve With More Time
1. **Real Authentication & Strict RLS:** Replace hardcoded user switching with Supabase Auth (magic links / Google SSO) and enforce `auth.uid()` Row-Level Security so only managers can write `attendance_logs` and `reviews`, and employees can only read their own rows.
2. **Shift & Leave Integration:** Support planned approved leaves / shift swaps directly inside `attendance_logs` so approved PTO does not penalize attendance rate or suggested review scores.
3. **Calibration & Bias Guardrails:** Add department-normalized score distribution charts and multi-manager calibration alerts across Cold Storage, Logistics & Fleet, Quality & Compliance, and Facility Ops.
4. **Action-Item Loop & Reminders:** Persist each review's AI-suggested next-month goal as a trackable checklist for the following check-in and add automated end-of-day roll-call / end-of-month review reminders.
