# Crystal Group EMS — Monthly Performance & Attendance Tracker

Internal monthly performance check-in and daily attendance tool built for **Crystal Group (Cold Chain Solutions)** using **Next.js (App Router)**, **React 19**, **Tailwind CSS**, **Supabase (PostgreSQL)**, and **Google Gemini / Groq AI**.

**Live Link:** [https://employee-management-system-gules-sigma.vercel.app/](https://employee-management-system-gules-sigma.vercel.app/)

---

## Features Built

1. **Simple Role Login (`src/components/LoginView.tsx`)**
   - Hardcoded **Manager** (`Vikram Mehta`, Operations Manager) and **20 Crystal Group Employees** across Cold Storage, Logistics & Fleet, Quality & Compliance, and Facility Ops.
   - Zero auth friction for rapid evaluation; session persists in `localStorage`.

2. **Manager Dashboard (`src/components/ManagerDashboard.tsx`)**
   - **Monthly Check-Ins:** Score any of the 20 employees monthly (`1–5`) across **Output Quality**, **Attendance**, and **Teamwork** with live overall score calculation, monthly attendance totals (`attended/workingDays`), and historical check-ins.
   - **Daily Attendance Roll Call:** Manager-only daily attendance marking (`Present`, `Late`, `Absent`) with a **Draft → Submit → Edit** flow. Late arrivals count toward days present while tracking punctuality separately, and monthly totals suggest a `1–5` Attendance score for monthly reviews.
   - **AI Coach & Align:** Checks draft manager feedback against the `1–5` scores, daily attendance summary, and past months, flags mismatches, and suggests constructive feedback + next-month focus goals.
   - **AI Team Pulse Brief:** Synthesizes submitted monthly reviews into team strengths, operational watchouts, and clickable priority 1:1 follow-ups.

3. **Employee Dashboard (`src/components/EmployeeDashboard.tsx`)**
   - Read-only **Daily Attendance Record** with clickable month pills (`Dec 2026`, `Nov`, `Oct`) and color-graded daily date badges.
   - Chronological **Monthly Score & Feedback Timeline** with 3-dimension progress bars and a **Score Momentum** chart.
   - **AI Career & Growth Digest:** Synthesizes multi-month manager feedback into recurring strengths and 3 practical next-month habits.

4. **Database Schema (`supabase/schema.sql`)**
   - `employees`, `reviews`, and `attendance_logs` tables with Oct–Nov 2026 historical seed data and Dec 2026 left open for live manager check-ins and attendance marking.

---

## Run Locally on Your System

### Prerequisites
- **Node.js 18+** and **npm** installed on your machine ([nodejs.org](https://nodejs.org))

### Step 1: Clone the repository and install dependencies
```bash
git clone https://github.com/sukantadutta2003-tech/Employee_Management_System.git
cd Employee_Management_System
npm install
```

### Step 2: Configure Environment Variables (Optional for Local Preview)
Create `.env.local` from the example file:
```bash
cp .env.example .env.local
```
To enable the AI features (**AI Coach & Align**, **Team Pulse Brief**, and **AI Growth Digest**), get a free API key (no credit card required) and add it to `.env.local`:
- **Option A (Google Gemini):** Create a key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) and set `GEMINI_API_KEY=...`
- **Option B (Groq):** Create a key at [console.groq.com/keys](https://console.groq.com/keys) and set `GROQ_API_KEY=...`

> **Note:** You do not need to set up any external database to run locally. Without Supabase keys in `.env.local`, the app automatically runs in local browser storage mode with all 20 employees and Oct–Nov 2026 attendance/review history preloaded. (If you want to connect your own Postgres instance later, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` and execute `supabase/schema.sql`.)

### Step 3: Start the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser and select either the **Manager** or any **Employee** profile to explore the app.
