# MindMate Frontend

Calm, safety-first React + TypeScript interface for the [MindMate](https://github.com/hammadmunir959/MindMate) FastAPI mental-health screening platform.

> **Important:** MindMate is a screening and care-coordination assistant, not a medical doctor or emergency service. AI outputs are always labeled as screening for licensed specialist review.

## Stack

- **Vite + React 19 + TypeScript** (strict mode)
- **React Router v7** (lazy role-partitioned route chunks)
- **Tailwind CSS v4** (logical CSS properties for full LTR/RTL readiness)
- **TanStack Query v5** (cache wiped cleanly on logout/role switch)
- **React Hook Form + Zod** (validation matching backend Pydantic constraints)
- **Self-hosted fonts** (`@fontsource/source-serif-4`, `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono`)
- **lucide-react** icons
- **Vitest + Testing Library + jsdom** unit & privacy-boundary tests

## Quick Start

```bash
cp .env.example .env
# Edit VITE_API_BASE_URL if your MindMate backend runs on a different origin
npm install
npm run dev
```

App runs on `http://localhost:5173` (already included in MindMate backend `ALLOWED_ORIGINS`).

## Scripts

```bash
npm run dev        # Start local dev server (port 5173)
npm run typecheck  # TypeScript check
npm run lint       # ESLint + jsx-a11y
npm run test       # Run Vitest suite
npm run build      # Production build (dist/)
```

## Architecture & Portals

- **Public & Auth:** Landing (`/`), Specialist Directory (`/specialists`), Community Forum (`/forum`, `/forum/:id`), Crisis Support (`/support`), Unified Login (`/login`), Patient/Specialist Registration (`/register`), Masked Email OTP (`/verify-otp`), Forgot/Reset Password (`/forgot-password`, `/reset-password`).
- **Patient Portal (`/patient/*`):** Dashboard, Explicit AI Screening Consent Gate, PIA SSE Chat (buffered safety guard + deterministic `risk_hold` crisis lock), Assessment History (`PatientSafeSummary` allow-list only — `D22-07`), 2-step PKT Appointment Booking, Appointments (meeting link shown only when approved + online), Anonymous Forum Composer, Profile & Privacy.
- **Specialist Portal (`/specialist/*`):** Dashboard with `D-22` Approval Gate checklist, Profile/Credentials/Availability, Appointments Queue (strict state machine + HTTPS meeting link validation), Linked Patients Limited View (zero email/phone/DOB), Clinical Review (Evidence Ledger, Decision Trace, Criterion Override & Release), Forum Answer Queue.
- **Admin & SuperAdmin Portal (`/admin/*`):** Overview (V2 stats placeholder), Specialist Approval Queue, Admin Management (SuperAdmin), Patients & Appointments Oversight, PHI Access Audit Logs (SuperAdmin), One-time SuperAdmin Setup (`/admin/setup`).
- **Settings & Planned V2/V3:** Notifications (`V2`), Moderation Queue (`V2`), Payments Checkout preview (`V3`), Live Language (English / Roman Urdu) & LTR/RTL Preview (`/settings/language`).

## Privacy & Safety Guarantees

- **In-memory JWT:** Access tokens are never persisted to `localStorage`. Logout and `401` wipe query cache and drafts.
- **Safe `<title>` & URLs:** Health terms, symptoms, and diagnoses never appear in URLs or document titles.
- **Strict allow-list rendering:**
  - Patients never see `diagnoser_results`, `treatment_plan`, `clinical_report`, or ICD-10-CM codes (`D22-07`).
  - Specialists never see linked patients' email, phone, or date of birth (`PatientSpecialistView`).
  - Public specialist cards never show contact info or CNIC (`SpecialistListResponse`).
  - Anonymous forum questions display `"Anonymous"` with zero `user_id` or `user_type` exposure (`D21-30`).
- **Deterministic Crisis Lock:** SSE `escalation` or `risk_hold` locks the chat composer and prioritizes Pakistan helplines (`Rescue 1122`, `Police 15`, `Umang 0311-7786264`, `Rozan 0304-111-1741` — marked pending clinical owner verification).
- **Safe errors:** Raw backend exceptions are never shown to users.

## Known Backend Companion Gaps (Handled Gracefully)

Some backend endpoints are not yet implemented in MindMate v2.0.0; the UI handles each transparently without inventing fake data:
- `GET /api/v1/admins/specialists` (pending/rejected approval queue list — lookup by ID works today)
- `GET /api/v1/specialists/me` & `GET /api/v1/admins/me` (UI calls `/{user_id}` and checks `admin.role`)
- `GET /api/v1/agent/sessions/{session_id}/messages` (resuming past chat transcript)
- `GET /api/v1/specialists/me/reviews` (queue list — lookup by `session_id` works today)
- `GET /api/v1/specialists/` query filters & public single-specialist detail endpoint
- Embedded display names on `AppointmentResponse`
- `total` wrapper on `GET /api/v1/patients/me/assessments`
- `GET /api/v1/config/helplines` (currently mirrored safely with pending verification notice)

