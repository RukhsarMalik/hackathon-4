# Implementation Plan: Phase 1 — Course Companion FTE Deterministic Backend

**Branch**: `001-phase1-fastapi-backend` | **Date**: 2026-03-23 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-phase1-fastapi-backend/spec.md`

## Summary

Build a fully deterministic FastAPI backend (Python 3.12) for the Course Companion
FTE, serving pre-written "Modern Python with Typing" course content to ChatGPT App
users. The backend performs ZERO LLM inference — it stores content, grades quizzes
with rule-based logic, tracks study progress, and enforces freemium access control.
All intelligent reasoning (explanation, tutoring, adaptation) happens in the
ChatGPT App frontend.

## Technical Context

**Language/Version**: Python 3.12
**Primary Dependencies**: FastAPI 0.115+, SQLModel 0.0.21+, python-jose[cryptography] 3.3+, passlib[bcrypt] 1.7+, pydantic-settings 2.x, uvicorn 0.30+, httpx (tests)
**Storage**: SQLite (dev) — file-based via SQLModel; PostgreSQL-compatible schema
**Testing**: pytest + httpx AsyncClient (integration tests against TestClient)
**Target Platform**: Linux server (Docker container); development on any OS via docker-compose
**Project Type**: web (backend API only; no frontend code in this repo)
**Performance Goals**: < 100ms p95 for all deterministic endpoints; supports 100+ concurrent users on free tier infra
**Constraints**: ZERO LLM API calls anywhere; uv package manager only; SQLite for dev (no external DB dependency); must boot in < 10s
**Scale/Scope**: 6 chapters, 30 quiz questions, unlimited users; Phase 1 only

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Principle | Status | Evidence |
|------|-----------|--------|----------|
| I. Zero-Backend-LLM | No LLM calls in backend | ✅ PASS | Pure FastAPI + SQLModel — no AI library imports anywhere in design |
| II. Hybrid Intelligence | Phase 2 only | ✅ PASS | This is Phase 1; `hybrid_enabled` flag is a boolean field only, not a feature |
| III. Dual Frontend | Backend serves both frontends | ✅ PASS | Single FastAPI app with OpenAPI spec; ChatGPT App + Web App both consume it |
| IV. Six Required Features | All 6 in scope | ✅ PASS | Content, Navigation, Search, Quizzes, Progress, Freemium Gate all specified |
| V. Agent Skills | 4 SKILL.md files | ✅ PASS | concept-explainer, quiz-master, socratic-tutor, progress-motivator all planned |
| VI. Phased Delivery | Phase 1 scope only | ✅ PASS | No Phase 2 LLM routes; `hybrid_enabled` flag reserved but not implemented |

**All gates PASS. Proceeding to Phase 0.**

**Post-design re-check**: ✅ PASS — data model and contracts contain no LLM routes or AI library dependencies.

## Project Structure

### Documentation (this feature)

```text
specs/001-phase1-fastapi-backend/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 API contracts
│   ├── auth.md
│   ├── chapters.md
│   ├── quizzes.md
│   ├── progress.md
│   └── access.md
└── tasks.md             # Phase 2 output (/sp.tasks - NOT created by /sp.plan)
```

### Source Code (repository root)

```text
course-companion-fte/
├── app/
│   ├── __init__.py
│   ├── main.py                    # FastAPI app factory + router registration
│   ├── config.py                  # pydantic-settings: DATABASE_URL, SECRET_KEY, etc.
│   ├── database.py                # SQLModel engine + get_session dependency
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py                # User table model
│   │   ├── chapter.py             # Chapter table model
│   │   ├── quiz.py                # Quiz + Question + QuizAttempt table models
│   │   └── progress.py            # UserProgress + StudySession table models
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── auth.py                # POST /auth/register, POST /auth/login
│   │   ├── chapters.py            # GET /chapters/, /chapters/{id}, /chapters/{id}/summary
│   │   ├── navigation.py          # GET /chapters/{id}/next, /previous, /related
│   │   ├── search.py              # GET /search, /search/sections
│   │   ├── quizzes.py             # GET /quizzes/{id}, POST /submit, GET /result/{id}
│   │   ├── progress.py            # GET/PUT /progress/{uid}, GET /stats, POST /session
│   │   └── access.py              # GET /access/check, /access/tier
│   ├── services/
│   │   ├── __init__.py
│   │   ├── content_service.py     # Chapter fetch + access gate enforcement
│   │   ├── quiz_service.py        # Deterministic grading logic (3 question types)
│   │   ├── progress_service.py    # Streak calculation, completion % computation
│   │   └── access_service.py      # Tier resolution + resource access check
│   └── skills/
│       ├── concept-explainer/SKILL.md
│       ├── quiz-master/SKILL.md
│       ├── socratic-tutor/SKILL.md
│       └── progress-motivator/SKILL.md
├── seed_data/
│   ├── chapters.json              # 6 chapters with markdown content + tags
│   └── quizzes.json               # 5 questions per chapter (30 total)
├── tests/
│   ├── __init__.py
│   ├── conftest.py                # Shared fixtures: test client, test DB, test users
│   ├── test_auth.py               # Register, login, token validation
│   ├── test_chapters.py           # Content delivery + access control
│   ├── test_navigation.py         # Next/prev/related
│   ├── test_search.py             # Keyword search
│   ├── test_quizzes.py            # Quiz fetch, submit, grading, past attempts
│   └── test_progress.py           # Mark complete, session logging, streak calc
├── chatgpt_app/
│   └── openapi_manifest.yaml      # ChatGPT App definition
├── pyproject.toml                 # uv project (FastAPI, SQLModel, jose, passlib...)
├── Dockerfile                     # python:3.12-slim, uv install, uvicorn
├── docker-compose.yml             # app + optional pgAdmin; ports 8000/5432
├── .env.example                   # DATABASE_URL, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE
└── README.md
```

**Structure Decision**: Single web API project under `course-companion-fte/` at repo
root. Backend-only; no frontend code. Tests co-located at project root under `tests/`.

## Complexity Tracking

> No constitution violations to justify.

## Key Design Decisions

### 1. SQLModel over raw SQLAlchemy
**Decision**: Use SQLModel (FastAPI author's library) combining Pydantic v2 models
and SQLAlchemy table definitions in one class.
**Rationale**: Reduces boilerplate; keeps Pydantic validation and ORM in sync.
Single source of truth for schema and validation.
**Alternatives**: Raw SQLAlchemy + separate Pydantic schemas (more files, more drift
risk). Rejected for this scope.

### 2. SQLite for dev, PostgreSQL-compatible schema
**Decision**: SQLite file DB for local dev and CI; production targets PostgreSQL.
**Rationale**: Zero external dependency for dev/tests. SQLModel/SQLAlchemy abstracts
the dialect differences for simple schemas. No JSON columns — stringify options/
synonyms as JSON strings in TEXT fields.
**Alternatives**: Always PostgreSQL (requires Docker in CI). Rejected to keep
dev setup simple.

### 3. Seed-on-startup pattern
**Decision**: Load `seed_data/chapters.json` and `seed_data/quizzes.json` on app
startup if tables are empty. Single `seed_database()` function called in lifespan.
**Rationale**: Ensures demo data is always present without a separate migration step.
Idempotent — only seeds when tables are empty.

### 4. JWT HS256 with configurable secret
**Decision**: Use `python-jose` with HS256. Secret from env var `SECRET_KEY`.
**Rationale**: Industry standard for stateless auth. Simple, no external auth service
required for Phase 1.

### 5. Standard response envelope
**Decision**: All endpoints return `{success, data, message}` or
`{success: false, error_code, message, data: null}`.
**Rationale**: ChatGPT App can reliably parse any response and give user-friendly
feedback. Error codes are machine-readable for conditional handling.

### 6. Streak calculation logic
**Decision**: A streak is the number of consecutive calendar days ending on today
or yesterday that have at least one StudySession record.
**Rationale**: Forgiving (yesterday counts) to avoid killing streaks for late-night
learners. Pure Python date arithmetic — no LLM.
