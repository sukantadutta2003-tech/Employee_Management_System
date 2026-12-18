# Crystal People (Lite) — Monthly Performance Check-Ins

Internal monthly performance check-in tool built for **Crystal Group (Cold Chain Solutions)** using **Next.js (App Router)**, **React 19**, **Tailwind CSS**, **Supabase (PostgreSQL)**, and **Google Gemini / Groq AI**.

---

## Features Built

1. **Simple Role Login (`src/components/LoginView.tsx`)**
   - Hardcoded **Manager** (`Vikram Mehta`, Operations Manager) and **20 Crystal Group Employees** (including Cold Storage, Logistics & Fleet, Quality & Compliance, and Facility Ops roles).
   - Zero auth friction for rapid evaluation; session persists in `localStorage`.

2. **Manager Dashboard (`src/components/ManagerDashboard.tsx`)**
   - Score any of the 20 employees monthly (`1–5`) across **Output Quality**, **Attendance**, and **Teamwork** with live overall score calculation.
   - Filter roster by `All`, `Pending`, or `Done` for the selected month, or search by name/role/department.
   - View each employee's historical check-ins alongside the active scoring form.
   - **AI Review Coach & Score-Alignment Analyzer**: Reviews draft manager notes against the 1–5 scores, flags mismatches (e.g., low Attendance score without written explanation), and generates constructive, concrete feedback + next-month action goals without inventing facts.
   - **AI Team Pulse Brief**: Synthesizes all submitted reviews for a month into team strengths, operational watchouts, and click-to-open priority 1:1 follow-ups.

3. **Employee Dashboard (`src/components/EmployeeDashboard.tsx`)**
   - Clean chronological **Monthly Timeline** showing timestamped manager reviews, overall score badges, 3-dimension visual bars, and written feedback.
   - **Score Momentum Chart** tracking progression across months.
   - **AI Career & Growth Digest**: Synthesizes multi-month feedback into recurring strengths and 3 practical next-month focus habits.

4. **Supabase Database (`supabase/schema.sql`)**
   - `employees` table (20 Crystal Group employees)
   - `reviews` table (one row per monthly review: `employee_id`, `employee_name`, `manager_name`, `review_month`, `output_quality`, `attendance`, `teamwork`, `overall_score`, `comment`, `created_at`, `updated_at`) with `UNIQUE (employee_id, review_month)` constraint for clean idempotent upserts.

---

## 5-Minute Setup (Supabase + Free AI Key + Local / Vercel)

### Step 1: Set up Supabase (Database)
1. Go to [supabase.com](https://supabase.com) and sign in (GitHub login is fastest) → click **New Project**.
2. Once the project is ready, open **SQL Editor** in the left sidebar → click **New Query**.
3. Open [`supabase/schema.sql`](./supabase/schema.sql), copy the entire file, paste it into the SQL Editor, and click **Run**.
   - This creates the `employees` and `reviews` tables, seeds all 20 employees, and adds Oct–Nov 2026 historical check-ins (leaving Dec 2026 open for the manager).
4. Go to **Project Settings → API** (or **Data API**) and copy:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon public key** (`eyJ...`)

### Step 2: Get a Free AI API Key
Pick **either** option (both are free without a credit card):
- **Option A (Recommended — Google Gemini):** Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey) → **Create API Key** → copy it as `GEMINI_API_KEY`.
- **Option B (Groq):** Go to [console.groq.com/keys](https://console.groq.com/keys) → **Create API Key** → copy it as `GROQ_API_KEY`.

### Step 3: Run Locally
```bash
cp .env.example .env.local
# Paste NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and GEMINI_API_KEY (or GROQ_API_KEY)

npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

> Note: If `.env.local` is not configured yet, the app boots cleanly in **Local Preview Mode** (saving reviews to browser `localStorage`) so you can inspect the UI immediately, then automatically switches to live Supabase persistence as soon as your keys are added.

### Step 4: Deploy to Vercel (Hosted Link)
1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repo.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY` (or `GROQ_API_KEY`)
4. Click **Deploy**.
