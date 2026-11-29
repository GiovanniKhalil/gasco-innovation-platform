# GASCO Enterprise Innovation Platform

An interactive, bilingual (Arabic/English) enterprise innovation management portal built for **GASCO (Egyptian Natural Gas Co.)** to digitize and govern the end-to-end lifecycle of operational, HSE, sustainability, and digital transformation proposals—from initial ideation and multi-stage engineering evaluation to field trials and enterprise-wide rollout.

**Live Demo:** [GASCO Enterprise Innovation Platform](https://gasco-innovation-platform.vercel.app/)

---

## Key Features & Functional Workflows

### 1. 6-Stage Operational Innovation Pipeline & 8-State Lifecycle
Ideas progress through a structured, auditable stage-gate workflow (`IdeaJourneyTracker` & stage-isolated workspaces):
- **Stage 1 — Idea Submission & Initial Triage:** Captures structured proposals (`SubmitIdea`) with problem statements, engineering solutions, implementation requirements, risks, attachments, and expected impact/cost tiers (`Opex` / `Capex` / `Board Capital`), alongside draft-saving support.
- **Stage 2 — Technological Feasibility & Engineering Audit:** Detailed technical and compliance review of specifications and field requirements.
- **Stage 3 — Executive Committee Scoring & Budget Authorization:** Multi-criteria scoring and clarification loops (`Needs Info`) with direct Idea Owner dialogue.
- **Stage 4 — On-Site Trial, Telemetry & Pilot Execution:** Field pilot authorization (`Approved for Trial`) and live test execution.
- **Stage 5 — Safety Integrity, Compliance & Final Assessment:** HSE compliance verification (`In Progress`), operational risk alerting, and scalability sign-off.
- **Stage 6 — Formal Corporate Deployment & Operations Launch:** Enterprise rollout (`Completed`) or documented archival (`Closed`).
- **8 Granular Status States:** `Draft`, `Submitted`, `Under Review`, `Needs Info`, `Approved for Trial`, `In Progress`, `Completed`, and `Closed`, each tracked in an immutable `statusHistory` audit trail.

### 2. Multi-Persona Dashboards & Role-Based Workspaces
The application dynamically renders tailored operational workspaces in `src/App.tsx` based on the authenticated user's active role (`RoleType`):
- **Idea Owner (`IdeaOwnerDashboard`):** Simplified 2-tab portal (*Submit New Idea* & *Track My Ideas*) featuring a searchable submissions table, 6-step visual stage tracker, estimated progression timelines, and an interactive audit dialogue feed to respond directly to `Needs Info` requests.
- **Stage Specialists & Evaluators (`EmployeeStageDashboard`):** Stage-isolated evaluation workspace where specialists only view proposals queued in their assigned stage (Stages 1–6). Includes a 5-tab inspection modal (*Overview*, *Technical Notes*, *Stage Alerts & Risk Log*, *Weighted Points & Evaluation*, and *Printable Stage Audit Report*), priority assignment (`High` / `Medium` / `Low`), and stage transition actions (*Approve & Forward*, *Request Info*, *Reject & Close*).
- **Department Manager (`DeptManagerDashboard`):** 4-tab command center (*Workflow Stages & Steps*, *Ideas Library*, *Department Employees*, and *Stage Allocation Matrix*) allowing managers to map department staff to specific pipeline stages, inspect proposals, update engineering scorecards, and filter the portfolio.
- **Governance & Permissions Admin (`GovPermissionsDashboard`):** Directory administration console for searching employee records by name or ID, editing user metadata/roles inline, removing accounts (with active-session self-delete protection), and onboarding/assigning corporate privileges by Employee ID.
- **Prototype Role Sandbox (`RoleSwitcherBar`):** Persistent top bar enabling instant persona switching across `IdeaOwner`, `Evaluator`, `Employee` (Stages 1–6), `DeptManager`, and `GovPermissions` for end-to-end workflow testing.

### 3. Weighted Scoring Engine & Multi-Criteria Filtering
- **100-Point Stage Scorecard (`EmployeeStageDashboard`):** Evaluates proposals across four 1–10 criteria (*Strategic Alignment*, *Technical Feasibility*, *Financial Value & ROI*, *HSE & Safety Compliance*) weighted into a 100-point index with automated grading thresholds (`80+` Recommended, `60–79` Minor Edits, `<60` Needs Revision).
- **3-Criteria & 4-Criteria Scorecards (`ScoreCard`):** Supports both 1–10 (`alignment`, `feasibility`, `value`) and 0–25 (`innovation`, `impact`, `costEfficiency`, `feasibilityNew`) evaluation models across `DeptManagerDashboard`, `Dashboard`, and `IdeasManagement`.
- **Unified Multi-Criteria Data Table (`IdeasDataTable`):** Real-time search across title, description, author, employee number, role, department, and idea ID, paired with department, priority, status, and chronological sorting filters.

### 4. Reporting, Localization & UX
- **Bilingual RTL/LTR & Theme Engine:** Instant switching between Arabic (`dir="rtl"`, `lang="ar"`) and English (`dir="ltr"`, `lang="en"`) with Cairo & JetBrains Mono typography and persistent Dark/Light mode.
- **Live Cairo Time Telemetry & Notifications (`Header`):** Real-time `Africa/Cairo` clock/date indicator, operational updates popover linked directly to specific ideas, and editable user profile modal (`ProfileModal`) with read-only corporate security fields.
- **CSV / Excel & Printable Audit Reports:** Client-side CSV export (with UTF-8 BOM support for Arabic text in `Dashboard.tsx` and `DeptManagerDashboard.tsx`) and print-ready formal GASCO stage audit sheets (`window.print()`).

---

## System Architecture & Security

### Role-Based Access Control (RBAC)
- Defined in `src/types.ts` across 7 organizational roles: `'Employee' | 'Coordinator' | 'Evaluator' | 'Committee' | 'IdeaOwner' | 'GovPermissions' | 'DeptManager'`.
- **Workspace Isolation:** `App.tsx` routes authenticated sessions strictly by `activeRole`, isolating governance administration (`GovPermissionsDashboard`), departmental allocation (`DeptManagerDashboard`), personal proposal tracking (`IdeaOwnerDashboard`), and stage-scoped auditing (`EmployeeStageDashboard`).
- **Stage-Gate Isolation:** In `EmployeeStageDashboard`, proposals are strictly filtered against `stageAssignments` (mapping Stages `1`–`6` to specific employee IDs) or the user's `assignedStage`, ensuring reviewers only act on ideas within their assigned gate.
- **Directory Safeguards:** `GovPermissionsDashboard` prevents admins from deleting their own active session account, and `ProfileModal` locks sensitive corporate fields (Corporate Email, Password, Role, Employee ID, Department) as read-only while allowing updates to display name, avatar, phone, and address.

### State Management & Persistence Architecture
- **Centralized Context (`src/context/PlatformContext.tsx`):** `PlatformProvider` manages authentication state, user directory (`rolesList`), proposals portfolio (`ideas`), stage assignments (`stageAssignments`), language, dark mode, and active selections via React Context (`usePlatform`).
- **Client-Side Persistence:** Application state is synchronized to browser `localStorage` (`gasco_ideas`, `gasco_users_list`, `gasco_current_user`, `gasco_is_authenticated`, `gasco_stage_assignments`, `gasco_language`, `gasco_dark_mode`) and seeded from `src/data/mockData.ts` (13 corporate personas and 12 pre-populated oil & gas innovation proposals).
- **Authentication Flow (`LoginPage.tsx`):** Supports corporate directory lookup by Employee ID or email against `rolesList` alongside one-click persona quick-access cards for evaluation and QA testing.
- **Backend / API Readiness:** The workspace currently runs as a client-side React SPA without active server routes or external database calls in `src/`. `express` and `@google/genai` are included in `package.json` (and `GEMINI_API_KEY` / `APP_URL` in `.env.example`) to support future server-side API proxying and AI-assisted evaluation extensions.

---

## Tech Stack

Dependencies and tooling configured in `package.json`:

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **Core UI** | React 19 (`react`, `react-dom`), TypeScript (`~5.8.2`) | Component architecture & strict static typing |
| **Build & Dev Tooling** | Vite (`^6.2.3`), `@vitejs/plugin-react`, `tsx` | Fast bundling, dev server on port 3000, TypeScript execution |
| **Styling & Design** | Tailwind CSS v4 (`@tailwindcss/vite`, `tailwindcss`, `autoprefixer`) | Utility-first styling, RTL/LTR directionality, custom GASCO theme tokens & dark mode |
| **Animations & Icons** | `motion` (`^12.23.24`), `lucide-react` (`^0.546.0`) | Spring modal/drawer transitions & crisp SVG iconography |
| **Platform / Future Integrations** | `@google/genai` (`^2.4.0`), `express` (`^4.21.2`), `dotenv` (`^17.2.3`) | Configured in `package.json` for backend Express routing and Gemini API integration |

---

## Getting Started / Local Setup

### Prerequisites
- **Node.js** (v18+ recommended) and **npm** (or **Bun**, as `bun.lock` is present)

### Installation & Running Locally

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and populate placeholders if integrating backend or Gemini API services:
   ```bash
   cp .env.example .env
   ```
   Variables defined in `.env.example`:
   - `GEMINI_API_KEY`: API key placeholder for future Gemini AI service calls.
   - `APP_URL`: Hosted application URL placeholder for self-referential links or callbacks.

3. **Start the development server:**
   Runs Vite on port `3000` (`vite --port=3000 --host=0.0.0.0`):
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Type-check and build for production:**
   ```bash
   npm run lint     # Runs tsc --noEmit
   npm run build    # Builds production bundle via Vite
   npm run preview  # Previews the built dist/ bundle locally
   ```

### Quick Testing Accounts (Seeded in `src/data/mockData.ts`)
On the login screen, enter any seeded **Employee ID** (e.g., `1005` for Mohamed Farouk — *IdeaOwner*, `1006` for Ismail Abdelrahman — *GovPermissions*, `2001` for Sulaiman Mansour — *DeptManager*, `1003` for Dr. Mona Abdelaziz — *Evaluator*, `2002`–`2007` for Stages 1–6 *Employees*) or select any profile directly from the **Corporate Identity Quick Access** panel.