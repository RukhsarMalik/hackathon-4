---
title: Course Companion FTE
emoji: 🐍
colorFrom: blue
colorTo: green
sdk: docker
app_port: 8000
pinned: false
---

# Course Companion FTE

A **fully deterministic** FastAPI backend for the "Modern Python with Typing" course. Zero LLM calls in the backend — all intelligent behavior (tutoring, explanations, adaptation) lives in the ChatGPT App frontend.

## Architecture: Zero-Backend-LLM

This backend is a pure content API:

- **No OpenAI, Anthropic, LangChain, or any AI library** is imported or used
- All quiz grading is rule-based (exact match, case-insensitive, synonym lists)
- Search is keyword frequency counting
- Related chapters are computed by tag overlap (Jaccard-style intersection count)
- Streak calculation is pure Python date arithmetic

The ChatGPT App's GPT model handles all reasoning, explanation, tutoring, and adaptation — the backend simply serves content, grades deterministically, and tracks progress.

## Quick Start

### Using Docker Compose (recommended)

```bash
cp .env.example .env
docker-compose up --build
```

Visit `http://localhost:8000/docs` for interactive API docs.

### Local development with uv

```bash
# Install uv if needed
pip install uv

# Install dependencies
uv sync

# Run the server
uv run uvicorn app.main:app --reload --port 8000
```

### Run tests

```bash
uv run pytest tests/ -v
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `sqlite:///./course_companion.db` | Database connection string |
| `SECRET_KEY` | `change-me-in-production` | JWT signing secret |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Token expiry (24 hours) |
| `APP_ENV` | `development` | Environment name |
| `ADMIN_EMAIL` | `admin@example.com` | Admin login email |
| `ADMIN_PASSWORD` | `changeme` | Admin login password |
| `OPENAI_API_KEY` | _(empty)_ | Required for Phase 2 & 3 AI features |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login and get JWT |
| GET | `/chapters/` | List all 6 chapters |
| GET | `/chapters/{id}` | Get full chapter (access gated) |
| GET | `/chapters/{id}/summary` | Get chapter summary |
| GET | `/chapters/{id}/next` | Next chapter |
| GET | `/chapters/{id}/previous` | Previous chapter |
| GET | `/chapters/{id}/related` | Related chapters (tag overlap) |
| GET | `/search/?q=` | Full-text keyword search |
| GET | `/search/sections?q=&chapter_id=` | Section-level search |
| GET | `/quizzes/{chapter_id}` | Get quiz (no answers) |
| POST | `/quizzes/{chapter_id}/submit` | Submit answers + get results |
| GET | `/quizzes/{chapter_id}/result/{id}` | Get past attempt |
| GET | `/progress/{user_id}` | Get progress |
| PUT | `/progress/{user_id}/chapters/{id}` | Mark chapter complete |
| GET | `/progress/{user_id}/stats` | Stats: streak, completion % |
| POST | `/progress/{user_id}/session` | Log study session |
| GET | `/access/check/{user_id}/{type}/{id}` | Check resource access |
| GET | `/access/tier/{user_id}` | Get tier info + upgrade options |
| GET | `/auth/me` | Get current user (fresh from DB) |
| POST | `/hybrid/learning-path/generate` | Generate adaptive path (Pro) |
| GET | `/hybrid/learning-path/current` | Current learning path (Pro) |
| GET | `/hybrid/assessments/{id}/questions` | AI assessment questions (Pro) |
| POST | `/hybrid/assessments/{id}/submit` | Submit AI assessment (Pro) |
| GET | `/hybrid/my-usage` | LLM usage for current user (Pro) |
| POST | `/admin/costs/login` | Admin login (separate auth) |
| GET | `/admin/costs/summary` | LLM cost summary |
| GET | `/admin/costs/users` | Per-user cost breakdown |
| PUT | `/admin/costs/set-tier/{user_id}` | Change user tier |
| POST | `/chat` | Chat proxy → OpenAI (Web App only, Phase 3) |

## Freemium Access Model

| Tier | Chapters | Quizzes | Hybrid AI |
|------|----------|---------|-----------|
| `free` | 1-3 only | 1-3 only | No |
| `premium` | All 6 | All 6 | No |
| `pro` | All 6 | All 6 | Yes |

## Seed Data

On startup, the app seeds 6 chapters and 30 quiz questions if the database is empty:

- **Ch1** (free): Introduction to Modern Python — walrus operator, match/case, f-strings
- **Ch2** (free): Type Hints & Annotations — PEP 484, union types, Final, TypedDict
- **Ch3** (free): Pydantic for Data Validation — BaseModel, Field, validators, v2 API
- **Ch4** (premium): Advanced Type Patterns — Literal, TypeGuard, ParamSpec, Annotated
- **Ch5** (premium): Generics & Protocols — TypeVar, Generic[T], Protocol, overload
- **Ch6** (premium): Python Typing Best Practices — mypy, gradual typing, py.typed

## How the ChatGPT App Connects

The `chatgpt_app/openapi_manifest.yaml` file is the OpenAPI spec consumed by the ChatGPT App (GPT). The GPT:

1. Authenticates via `/auth/login` to get a JWT
2. Fetches course content from `/chapters/`
3. Searches with `/search/`
4. Guides users through quizzes via `/quizzes/`
5. Tracks progress via `/progress/`

The 4 agent skills (`app/skills/`) define the GPT's behavior patterns (concept explainer, quiz master, Socratic tutor, progress motivator).

## Deliverables Checklist

- [x] Zero-LLM backend (no openai/anthropic imports anywhere)
- [x] 6 chapter seed data with 300-400 word markdown content
- [x] 30 quiz questions (5 per chapter, 3 types)
- [x] Freemium access gate (free=ch1-3, premium/pro=all)
- [x] JWT authentication (register + login)
- [x] Full-text keyword search (deterministic)
- [x] Related chapters (tag overlap algorithm)
- [x] Streak calculation (consecutive days)
- [x] Progress tracking (mark complete + study sessions)
- [x] 4 SKILL.md files for ChatGPT App skills
- [x] OpenAPI manifest for ChatGPT App integration
- [x] Full test suite (pytest)
- [x] Docker + docker-compose
- [x] Phase 2 hybrid AI endpoints (pro-gated, cost tracked)
- [x] Admin panel with separate JWT auth (POST /admin/costs/login)
- [x] GET /auth/me for fresh user data
- [x] Phase 3 chat proxy (web app only, NOT ChatGPT App backend)
