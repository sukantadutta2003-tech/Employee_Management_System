# Crystal People (Lite) — One-Page Technical Document

**Project:** Crystal Group Monthly Performance Check-In Prototype  
**Stack:** Next.js 15 (App Router, React 19, TypeScript), Tailwind CSS v4, Supabase (PostgreSQL), Google Gemini 2.5 Flash / Groq Llama 3.3 70B (`POST /api/ai`)

---

## 1. Architecture Overview

Crystal People (Lite) uses a lightweight, server-assisted client architecture tailored for rapid deployment on Vercel with zero external backend servers:

- **Frontend (`src/app/page.tsx`, `src/components/*`):**
  - **Hardcoded Role Access (`LoginView`):** Instant sign-in as Operations Manager (`Vikram Mehta`) or any of the 20 seeded Crystal Group Cold Chain employees. Active session is stored in `localStorage`.
  - **Manager Workspace (`ManagerDashboard`):** Month-scoped check-in cockpit featuring team completion KPIs, roster filtering (`All` / `Pending` / `Done`), 1–5 dimension selectors (**Output Quality**, **Attendance**, **Teamwork**), live overall average preview, historical context, and inline AI coaching.
  - **Employee Workspace (`EmployeeDashboard`):** Personal timeline view sorted newest-first with exact timestamps, 3-dimension progress bars, SVG score-momentum sparkline, and an on-demand AI growth digest.
- **Database Layer (`src/lib/supabase.ts` & `supabase/schema.sql`):**
  - **`employees` table:** 20 team members (`id`, `name`, `role_title`, `department`, `email`, `avatar_initials`).
  - **`reviews` table:** One row per monthly check-in (`id`, `employee_id`, `employee_name`, `manager_name`, `review_month`, `output_quality`, `attendance`, `teamwork`, `overall_score` generated column, `comment`, `created_at`, `updated_at`) with a composite `UNIQUE (employee_id, review_month)` constraint so edits upsert cleanly without duplicate rows.
  - **Fallback Safety:** If Supabase environment variables are absent during initial preview, the client falls back transparently to browser `localStorage` with a clear UI status pill and setup modal.
- **AI Layer (`src/lib/ai.ts` & `src/app/api/ai/route.ts`):**
  - Server-side Next.js Route Handler keeps the AI API key off the client bundle.
  - Enforces strict JSON-schema responses (`responseMimeType: "application/json"` on Gemini; `response_format: { type: "json_object" }` on Groq) so outputs render as structured UI cards rather than unformatted text walls.

---

## 2. Short Note: Why We Used AI This Way & What We Would Improve Next

### Why This AI Design (Value Over Decoration)
Rather than adding a generic "summarize this comment" button, we targeted the three highest-friction failure modes in monthly check-ins for a 20-person operations team:

1. **Score-to-Feedback Misalignment & Vague Notes (`mode: "coach"`):** Under operational time pressure, managers often enter a low score (e.g., `2/5` Attendance) alongside a vague or contradictory two-word note. **AI Coach & Align** inspects the 1–5 scores against the draft note + prior two months of context, flags mismatches before submission, and rewrites rough bullets into specific, respectful feedback with one measurable next-month goal—without inventing unstated facts.
2. **Manager Blind Spots Across 20 Direct Reports (`mode: "team-brief"`):** Reading 20 separate comment boxes hides systemic shift or department patterns. **Team Pulse Brief** aggregates the active month's submitted reviews into team strengths, operational watchouts, and clickable priority 1:1 follow-ups.
3. **Turning Static History into Action (`mode: "employee-growth"`):** Employees rarely know how to convert scattered monthly comments into habits. **AI Career & Growth Digest** synthesizes an employee's chronological history into recurring strengths and three concrete habits tied to their lowest-scoring dimensions.

### What We Would Improve With More Time
1. **Real Authentication & Strict RLS:** Replace hardcoded login with Supabase Auth (magic links / Google SSO) and enforce Row-Level Security policies using `auth.uid()` so employees can `SELECT` only their own rows and only managers can `INSERT`/`UPDATE` reviews.
2. **Calibration & Bias Guardrails:** Add department-normalized score distribution charts and multi-manager calibration flags (detecting overly lenient or harsh raters across shifts).
3. **Action-Item Tracking Loop:** Persist the AI-suggested "Next-Month Focus" as a trackable checkbox on each review so next month's check-in automatically surfaces whether last month's goal was met.
4. **Automated Notifications & Exports:** Add Slack/email reminders for pending monthly reviews and one-click CSV/PDF export for quarterly HR cycles.
