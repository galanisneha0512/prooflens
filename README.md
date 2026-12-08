# ProofLens — AI-Powered JD-to-GitHub Proof-of-Work Auditor & Career Roadmap Engine

> **Hack2skill | Build Smarter Ecosystems**

## Chosen Vertical
**Campus** (Career Development & Placement Preparation)

---

## Problem Identified
During campus placements, students apply to dozens of technical roles using generic, keyword-stuffed resumes while recruiters and placement cells struggle to verify whether a candidate has actually built what they claim.
- **Why current tools fail:** Standard AI resume checkers only match surface-level text keywords (*"Did you write FastAPI on your resume?"*) rather than auditing real code artifacts.
- **The Gap:** Students get rejected in technical screenings without knowing which exact architectural proof (e.g., JWT auth middleware, database schemas, Dockerfiles, automated tests, CI workflows) is missing from their GitHub profile for a target Job Description (JD).

---

## Target Audience
1. **Final & Pre-Final Year Engineering Students** preparing for technical internships and campus placements.
2. **Campus Placement Cells & Technical Recruiters** screening student portfolios quickly and objectively.

---

## Proposed Solution
**ProofLens** bridges the gap between static Job Descriptions and live engineering proof. A student or recruiter enters a **Job Description** and any **public GitHub Username**. ProofLens inspects public repository metadata, root file trees, and dependency manifests (`package.json`, `requirements.txt`, `pyproject.toml`, `pom.xml`), optionally cross-checks an uploaded resume, and combines deterministic rule matching with grounded AI reasoning to:
1. Verify which JD skills are backed by real code (`Verified`, `Partial`, `Missing`) with clickable repository links.
2. Generate an **Editable 48-Hour Dependency Graph Roadmap** spanning 4 phases (`0–12h`, `12–24h`, `24–36h`, `36–48h`).
3. Synthesize **2 real-world weekend project blueprints** with official documentation references.
4. Discover **live matching developer jobs** from public job APIs (Remotive & Arbeitnow) and audit the candidate's profile against any live posting in 1 click.
5. Toggle cleanly between **Student Roadmap**, **Recruiter Quick-Screen**, and **Resume Truth Check**.

---

## Approach, Inspection Scope & Logic
To stay fast (~15 seconds) without requiring OAuth login, ProofLens **does not** clone entire source codebases. Instead, it inspects:
1. **Public GitHub Profile & Repo Metadata (`src/services/githubClient.js`, `api/github.js`):** Fetches the user profile and up to 30 recently updated public repositories, languages, and topics.
2. **Top 10 Original Repo Root Trees & Manifests (`src/core/deterministicParser.js`):** Inspects root directory entries (`Dockerfile`, `tests/`, `.github/workflows`, `schema.sql`), monorepo subfolders (`frontend/`, `backend/`, `client/`, `server/`), and parses `package.json`, `requirements.txt`, `pyproject.toml`, and `pom.xml`.
3. **Deterministic Verification + Grounded AI (`src/core/skillMatcher.js`, `api/audit.js`):**
   - Skill verification statuses (`Verified` / `Partial` / `Missing`) and repository paths are computed **deterministically** from real fetched manifests—eliminating fabricated citations and **reducing AI hallucination**.
   - **Groq (`openai/gpt-oss-120b`)** primary + **Google Gemini (`gemini-3.5-flash-lite`)** fallback enrich the skill breakdown, 48-hour dependency graph, and real-world project recommendations when API keys are configured.

---

## Technology Stack
- **Frontend:** React 19 + Vite 8 + Tailwind CSS v4 + `lucide-react`
- **Persistence:** IndexedDB (`src/utils/storage.js`) with `localStorage` fallback + portable JSON Backup/Restore
- **Audio & UX:** Web Audio API motivating synth soundscape (`src/hooks/useAmbientMusic.js`) with *Drive* / *Chill* modes and mute toggle
- **External APIs:** GitHub REST API v3, Remotive Public Jobs API, Arbeitnow Public Job Board API
- **AI Engine (Serverless `/api/audit`):** Groq API (`openai/gpt-oss-120b` / `openai/gpt-oss-20b`) + Google Gemini (`gemini-3.5-flash-lite`)
- **Testing:** Vitest (`tests/`)

---

## How It Works (Main Features & Pages)
- **Overview (`LandingPage`):** Interactive live-user preview (`@tiangolo`), Resume Claims vs. GitHub Proof comparison, and 1-click instant demo triggers.
- **Audit Studio (`AuditWorkspacePage`):** Public GitHub profile preview with clickable GitHub link, JD input, 1-click role presets, and optional Resume Upload/Paste (`.txt`, `.md`, `.pdf`).
- **Live Job Matcher (`JobMatcherPage`):** Detects domains/languages from GitHub + optional LinkedIn/bio keywords, queries live public job APIs, scores stack fit, and launches a 1-click audit against any job posting.
- **Report & Roadmap (`ReportDashboardPage`):**
  - **Student Roadmap:** Proof Score ring, language distribution, filterable skill matrix with direct GitHub repo links, editable 48-hour dependency graph, and real-world project blueprints with official docs.
  - **Recruiter Quick-Screen:** Evidence table with priority, confidence, repo links, interview verification prompts, and 1-click summary copy.
  - **Resume Truth Check:** Flags unproven CV claims and hidden GitHub strengths.
  - **Exports:** Download `.md` / `.json` or copy Markdown summary.

- **Batch Screener (`BatchScreenerPage`):** Screen up to 12 student GitHub handles (or upload a CSV roster) against one JD, export a ranked shortlist CSV, or open any student's full report.
- **Shareable Reports & Exports:** Generate portable Share Links (`?id=...` via Supabase or self-contained `#r=...` snapshot URLs), or download `.md` / `.json`.
- **Deep Code & Private Repo Support:** Inspects nested `src/`, `tests/`, `.github/workflows/`, sample entry files (`jwt.verify`, SQL/ORM patterns), recent commit counts, and supports an optional session-only GitHub read token.

---

## Deployment Instructions (Running Locally)
```bash
# 1. Install dependencies
npm install

# 2. Configure server-side keys in .env.local (required for live AI reasoning)
cp .env.example .env.local
# Add GROQ_API_KEY, GEMINI_API_KEY, GITHUB_TOKEN
# Optional production keys: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, ADZUNA_APP_ID, ADZUNA_APP_KEY

# 3. Start local development server (includes local /api/* middleware)
npm run dev

# 4. Run unit tests, linter, and production build
npm test
npm run lint
npm run build
```

Deploy directly to **Vercel** from your single-branch GitHub repository and configure `GROQ_API_KEY`, `GEMINI_API_KEY`, and optional `GITHUB_TOKEN` in Vercel Environment Variables.

---

## Evaluation Alignment
- **Code Quality:** Modular separation across deterministic core (`src/core/`), API services (`src/services/`, `api/_lib/`), reusable UI components (`src/components/`), and multi-page routes (`src/pages/`).
- **Security:** Server-side API keys (`GROQ_API_KEY`, `GEMINI_API_KEY`, `GITHUB_TOKEN`), strict input validation (`src/utils/validators.js`, `api/_lib/validateRequest.js`), sliding-window rate limiting (`api/_lib/rateLimit.js`), session-only memory for optional private tokens, and `.gitignore` protection.
- **Efficiency:** 15-minute caching (`api/_lib/cache.js`), concurrent top-10 repository manifest inspection, and single-call `/api/github?deep=1` proxy.
- **Testing:** Automated Vitest suite (`tests/`) covering manifest parsing, scoring, skill matching, validators, and false-positive resume protection, plus ESLint verification.
- **Accessibility & Responsiveness:** Semantic landmarks, ARIA labels, keyboard-accessible portal modals, `prefers-reduced-motion` support, and mobile-first responsive layouts.
- **Problem Statement Alignment:** Directly bridges campus placement resume claims vs. verifiable GitHub code artifacts for both students and placement cells.

---

## Assumptions, Limitations & Disclaimer
- By default, **public** GitHub repositories are inspected; candidates may optionally supply a session-only read token in Audit Studio to inspect private repositories.
- Unauthenticated client-side GitHub API calls are subject to GitHub's public rate limit (60 requests/hour per IP); configuring `GITHUB_TOKEN` in Vercel raises capacity to 5,000 requests/hour.
- **Placement Disclaimer:** ProofLens provides portfolio readiness insights and skill-gap guidance based on public GitHub code artifacts. It does **not** guarantee interviews, job offers, or final campus placement.

---

## Screenshots

### 1. Overview & Instant Demo
Hero dashboard preview backed by live public GitHub metadata (`@tiangolo`), warm+cool aurora backdrop, motivating Anthem synth toggle, and 1-click JD demo triggers.
![ProofLens Overview](docs/screenshots/overview.png)

### 2. Audit Studio & Resume Truth Check
Supports any public GitHub handle/URL (plus optional session-only token for private repos), target Job Description with 1-click role presets, and structured `.pdf`/`.txt` resume parsing via `pdfjs-dist`.
![ProofLens Audit Studio](docs/screenshots/audit-studio.png)

### 3. Live Groq AI Report & Skill Breakdown
Shows the live `Groq (openai/gpt-oss-120b)` provider badge, real scanned repository links, Deep Code Signals, calibrated Proof Score ring, and AI-grounded skill explanations.
![ProofLens Report Overview](docs/screenshots/report-roadmap.png)
![Live Groq AI Report](docs/screenshots/live-groq-report.png)

### 4. Interactive 48-Hour Dependency Graph & Calendar Reminders (`.ics`)
Color-coded 4-phase React Flow dependency graph (`0–12h`, `12–24h`, `24–36h`, `36–48h`) with editable tasks, live score projection, start date picker, and 1-click `.ics` calendar reminder export.
![48-Hour Dependency Graph](docs/screenshots/roadmap-graph.png)

### 5. Real-World Weekend Project Ideas & Official Docs Resources
Tailored weekend capstone blueprints aligned to the target JD and missing skills, including deliverables, starter CLI commands, and clickable official documentation links.
![Project Ideas & Docs](docs/screenshots/project-ideas-docs.png)

### 6. Recruiter Quick-Screen Scorecard & Resume Truth Check
Structured interview verification table with confidence ratings, repository artifact paths, 1-click evaluation summary copy, and Resume vs. GitHub Truth Check.
![Recruiter Scorecard](docs/screenshots/recruiter-scorecard.png)

### 7. Live Job Matcher (Country & Criteria Filters)
Queries live public job feeds (Remotive, Arbeitnow, Greenhouse ATS, optional Adzuna) filtered by country/region, experience level, role track, and remote preference with 1-click profile auditing.
![Live Job Matcher](docs/screenshots/job-matcher.png)
![Live Job Matcher Result](docs/screenshots/job-matcher-result.png)

### 8. Campus Placement Batch Screener
Screens up to 12 student GitHub handles (or imported CSV roster) against one JD, persists results locally, and exports ranked CSV, JSON, or PDF shortlists.
![ProofLens Batch Screener](docs/screenshots/batch-screener.png)
![ProofLens Batch Screener Processing](docs/screenshots/batch-screener-processing.png)

---

## Mobile Responsiveness Showcase

### Mobile Screen 1 — Overview & Audit Studio
Responsive layout with compact fixed header, touch-friendly controls, and stacked forms on mobile viewports.
![Mobile Overview](docs/screenshots/mobile-overview.png)

### Mobile Screen 2 — Mobile Report, Checklist & Score Ring
Responsive Proof Score ring, wrapping persona tabs, and mobile-friendly 48-hour checklist view.
![Mobile Report](docs/screenshots/mobile-report.png)

### Mobile Screen 3 — Mobile Recruiter Cards & Batch Shortlist
Card-based mobile layouts replacing wide tables for zero horizontal scrolling on phones.
![Mobile Recruiter Cards](docs/screenshots/mobile-cards.png)

---

## Live Application Link
- **Live URL:** https://prooflens-omega.vercel.app
