---
id: 002
title: Phase 1 Backend Plan
stage: plan
date: 2026-03-23
surface: agent
model: claude-sonnet-4-6
feature: 001-phase1-fastapi-backend
branch: 001-phase1-fastapi-backend
user: rukhsarmalik
command: /sp.plan
labels: ["plan","phase1","fastapi","sqlite","jwt","zero-backend-llm","modern-python"]
links:
  spec: specs/001-phase1-fastapi-backend/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-phase1-fastapi-backend/plan.md
  - specs/001-phase1-fastapi-backend/research.md
  - specs/001-phase1-fastapi-backend/data-model.md
  - specs/001-phase1-fastapi-backend/quickstart.md
  - specs/001-phase1-fastapi-backend/contracts/auth.md
  - specs/001-phase1-fastapi-backend/contracts/chapters.md
  - specs/001-phase1-fastapi-backend/contracts/quizzes.md
  - specs/001-phase1-fastapi-backend/contracts/progress.md
  - specs/001-phase1-fastapi-backend/contracts/access.md
tests:
  - null
---

## Prompt

/sp.plan (no args — uses current branch 001-phase1-fastapi-backend)

## Response snapshot

Ran `setup-plan.sh --json`, loaded spec and constitution. Executed full planning workflow:

**Constitution Check**: All 6 gates PASS (Zero-LLM ✅, Hybrid ✅, Dual Frontend ✅, 6 Features ✅, Skills ✅, Phased Delivery ✅).

**Phase 0 — research.md**: Resolved all design decisions:
- uv + FastAPI 0.115 + SQLModel + python-jose/passlib for JWT/bcrypt
- SQLite dev / PostgreSQL-compatible schema
- Deterministic grading algorithm (3 types: MC exact match, TF case-insensitive, fill_blank synonym list)
- Streak algorithm (consecutive calendar days ending today/yesterday)
- Keyword search (substring count, relevance = occurrence count)
- Related chapters (tag token overlap, top 3)
- Freemium TIER_ACCESS constant, seed-on-startup pattern

**Phase 1 — data-model.md**: 7 entities with fields, constraints, seed data preview:
User, Chapter, Quiz, Question, QuizAttempt, UserProgress, StudySession + all Pydantic response schemas

**Phase 1 — contracts/** (5 files):
- auth.md: POST /auth/register, POST /auth/login, GET /health
- chapters.md: GET /chapters/, /chapters/{id}, /summary, /next, /prev, /related, /search, /search/sections
- quizzes.md: GET /quizzes/{id}, POST /submit, GET /result/{attempt_id}
- progress.md: GET /progress/{uid}, PUT /progress/{uid}/chapters/{id}, GET /stats, POST /session
- access.md: GET /access/check/{uid}/{type}/{id}, GET /access/tier/{uid}

**Phase 1 — quickstart.md**: Step-by-step verification guide covering all 8 API scenarios + zero-LLM audit command

**Agent context**: CLAUDE.md updated with Python 3.12 + full dependency stack

## Outcome

- ✅ Impact: Complete architectural plan with 5 contracts, data model, research, and quickstart — ready for /sp.tasks
- 🧪 Tests: N/A (planning phase)
- 📁 Files: plan.md, research.md, data-model.md, quickstart.md, contracts/auth.md, contracts/chapters.md, contracts/quizzes.md, contracts/progress.md, contracts/access.md
- 🔁 Next prompts: /sp.tasks to generate implementation task list
- 🧠 Reflection: All design decisions were fully derivable from spec + constitution; no clarifications needed

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): constitution check — all 6 PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
