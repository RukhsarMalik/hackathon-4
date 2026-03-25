# Course Companion FTE — Hackathon IV Submission

An AI-powered course companion for **"Modern Python with Typing"** built as a freemium SaaS with three delivery phases: a ChatGPT App, a Next.js Web App, and a FastAPI backend.

---

## Architecture Overview

```
Students
  ├── ChatGPT App (Phase 1 & 2)        — GPT system prompt + SKILL.md knowledge files
  │     └── calls → FastAPI Backend    — deterministic, ZERO LLM calls in Phase 1
  └── Next.js Web App (Phase 3)        — full UI with floating AI assistant
        └── calls → FastAPI Backend    — chat proxy forwards to OpenAI gpt-4o-mini

FastAPI Backend (localhost:8000)
  ├── Phase 1: Zero-LLM endpoints      — chapters, quizzes, progress, search, auth
  ├── Phase 2: Hybrid AI (Pro-gated)   — adaptive learning path, AI assessments
  ├── Phase 3: Chat proxy              — web app floating assistant ONLY
  └── Admin: Cost dashboard            — separate JWT auth, tier management

Database: SQLite (dev) / PostgreSQL-compatible schema (prod)
```

See [`docs/architecture.md`](docs/architecture.md) for the full ASCII diagram.

---

## Phases

### Phase 1 — Zero-Backend-LLM (Free tier)

All intelligence lives in the **ChatGPT App** (GPT system prompt + 4 SKILL.md files). The backend is a pure content API:

- `POST /auth/register` / `POST /auth/login` / `GET /auth/me`
- `GET /chapters/` / `GET /chapters/{id}` / `GET /chapters/{id}/next` / `GET /chapters/{id}/previous`
- `GET /search?q=`
- `GET /quizzes/{chapter_id}` / `POST /quizzes/{chapter_id}/submit`
- `GET /progress/{user_id}` / `PUT /progress/{user_id}/chapters/{id}` / `GET /progress/{user_id}/stats` / `POST /progress/{user_id}/session`
- `GET /access/check/...` / `GET /access/tier/{user_id}`

**Zero LLM calls. Rule-based quiz grading. Keyword search. Freemium tier gating.**

### Phase 2 — Hybrid Intelligence (Pro tier)

User-initiated LLM calls, pro-gated, cost tracked per user:

- `POST /hybrid/learning-path/generate` — adaptive learning path (GPT-4o)
- `GET /hybrid/learning-path/current`
- `GET /hybrid/assessments/{id}/questions` — AI-graded open questions
- `POST /hybrid/assessments/{id}/submit`
- `GET /hybrid/my-usage`

### Phase 3 — Web App Chat (Next.js only)

- `POST /chat` — proxy to OpenAI gpt-4o-mini for the floating assistant in the web UI
- **NOT part of the ChatGPT App integration**

---

## Tier Access

| Feature | Free | Premium | Pro |
|---------|------|---------|-----|
| Chapters 1–3 | ✅ | ✅ | ✅ |
| Chapters 4–6 | ❌ | ✅ | ✅ |
| Quizzes 1–3 | ✅ | ✅ | ✅ |
| Quizzes 4–6 | ❌ | ✅ | ✅ |
| Progress tracking | ✅ | ✅ | ✅ |
| Adaptive Learning Path | ❌ | ❌ | ✅ |
| AI Assessments | ❌ | ❌ | ✅ |
| AI Usage dashboard | ❌ | ❌ | ✅ |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI 0.115+, Python 3.12, SQLModel, Uvicorn |
| Auth | JWT (python-jose), bcrypt (passlib) |
| Database | SQLite (dev), PostgreSQL-compatible schema |
| AI (Phase 2+) | OpenAI GPT-4o / GPT-4o-mini |
| Web Frontend | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| State | Zustand (auth), TanStack Query v5 (server state) |
| ChatGPT App | GPT App with custom Actions (OpenAPI manifest) |
| Deployment | Docker + docker-compose |

---

## Quick Start

### Backend

```bash
cd course-companion-fte
cp .env.example .env
# Edit .env — set SECRET_KEY, ADMIN_EMAIL, ADMIN_PASSWORD
# For Phase 2/3 AI features: set OPENAI_API_KEY

# With Docker (recommended)
docker-compose up --build

# Or with uv
pip install uv
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### Web Frontend

```bash
cd course-companion-web
cp .env.local.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:8000

npm install
npm run dev
```

Web app: http://localhost:3000

---

## Environment Variables

### Backend (`.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `SECRET_KEY` | `change-me-in-production` | JWT signing secret |
| `DATABASE_URL` | `sqlite:///./course_companion.db` | Database URL |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Token TTL (24h) |
| `ADMIN_EMAIL` | `admin@example.com` | Admin login email |
| `ADMIN_PASSWORD` | `changeme` | Admin login password |
| `OPENAI_API_KEY` | _(empty)_ | Required for Phase 2 & 3 AI features |

### Frontend (`.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | FastAPI backend URL (e.g. `http://localhost:8000`) |

---

## Admin Panel

The admin panel lives at `/admin` (separate from the main app).

- Login at `/admin/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- View LLM cost summary and per-user usage
- Upgrade/downgrade user tiers (free → premium → pro)

Admin uses a **separate JWT** with `role: "admin"` claim — completely isolated from regular user auth.

---

## ChatGPT App Integration

The `chatgpt_app/` directory in `course-companion-fte` contains:

- `openapi_manifest.yaml` — OpenAPI spec consumed by the GPT App (Phase 1 endpoints only)
- `gpt_instructions.md` — System prompt for the GPT
- `skills/` — 4 SKILL.md knowledge files loaded into the GPT:
  - `concept-explainer.SKILL.md`
  - `quiz-master.SKILL.md`
  - `socratic-tutor.SKILL.md`
  - `progress-motivator.SKILL.md`

---

## Zero-LLM Compliance

| Component | LLM Calls | Compliant |
|-----------|-----------|-----------|
| Phase 1 backend endpoints | 0 | ✅ |
| Phase 2 hybrid endpoints | Yes (pro-gated, user-initiated) | ✅ |
| Phase 3 chat endpoint | Yes (web app only, NOT ChatGPT App) | ✅ |
| Quiz grading | Rule-based (exact match + synonyms) | ✅ |
| Search | Keyword frequency count | ✅ |
| Related chapters | Tag overlap (Jaccard-style) | ✅ |
| Streak calculation | Pure Python date arithmetic | ✅ |

---

## Course Content

**Modern Python with Typing** — 6 chapters, 30 quiz questions (5 per chapter)

| Chapter | Tier | Topic |
|---------|------|-------|
| Ch1 | Free | Introduction to Modern Python (walrus, match/case, f-strings) |
| Ch2 | Free | Type Hints & Annotations (PEP 484, union, Final, TypedDict) |
| Ch3 | Free | Pydantic for Data Validation (BaseModel, Field, validators) |
| Ch4 | Premium | Advanced Type Patterns (Literal, TypeGuard, ParamSpec, Annotated) |
| Ch5 | Premium | Generics & Protocols (TypeVar, Generic[T], Protocol, overload) |
| Ch6 | Premium | Python Typing Best Practices (mypy, gradual typing, py.typed) |

---

## Running Tests

```bash
cd course-companion-fte
uv run pytest tests/ -v
```
