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
2. **Top 5 Original Repo Root Trees & Manifests (`src/core/deterministicParser.js`):** Inspects root directory entries (`Dockerfile`, `tests/`, `.github/workflows`, `schema.sql`) and parses `package.json`, `requirements.txt`, `pyproject.toml`, and `pom.xml`.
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

## Assumptions, Limitations & Disclaimer
- Only **public** GitHub repositories are inspected (private repositories are not accessed).
- Unauthenticated client-side GitHub API calls are subject to GitHub's public rate limit (60 requests/hour per IP); adding `GITHUB_TOKEN` in Vercel increases server-side capacity to 5,000 requests/hour.
- **Placement Disclaimer:** ProofLens provides portfolio readiness insights and skill-gap guidance based on public GitHub code artifacts. It does **not** guarantee interviews, job offers, or final campus placement.

---

## Screenshots

### 1. Overview & Instant Demo
Hero dashboard preview backed by live public GitHub metadata (`@tiangolo`), warm+cool aurora backdrop, motivating Anthem synth toggle, and 1-click JD demo triggers.
![ProofLens Overview](docs/screenshots/overview.png)

### 2. Audit Studio & Resume Truth Check
Supports any public GitHub handle/URL (plus optional session-only token for private repos), target Job Description with 1-click role presets, and structured `.pdf`/`.txt` resume parsing via `pdfjs-dist`.
![ProofLens Audit Studio](docs/screenshots/audit-studio.png)

### 3. Proof Score Report & Interactive 48-Hour Dependency Graph
Displays deterministic + AI-enriched skill verification with clickable GitHub evidence links, an editable 4-phase React Flow dependency roadmap with `.ics` calendar reminders, Recruiter Quick-Screen, and shareable links.
![ProofLens Report & Roadmap](docs/screenshots/report-roadmap.png)

### 4. Campus Placement Batch Screener
Screens up to 12 student GitHub handles (or imported CSV roster) against one JD, persists results locally, and exports ranked CSV, JSON, or PDF shortlists.
![ProofLens Batch Screener](docs/screenshots/batch-screener.png)

---

## Live Application Link
- **Live URL:** https://prooflens-omega.vercel.app
