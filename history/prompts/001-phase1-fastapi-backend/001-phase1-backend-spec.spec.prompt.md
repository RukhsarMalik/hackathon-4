---
id: 001
title: Phase 1 Backend Spec
stage: spec
date: 2026-03-23
surface: agent
model: claude-sonnet-4-6
feature: 001-phase1-fastapi-backend
branch: 001-phase1-fastapi-backend
user: rukhsarmalik
command: /sp.specify
labels: ["spec","phase1","fastapi","zero-backend-llm","modern-python","course-companion"]
links:
  spec: specs/001-phase1-fastapi-backend/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-phase1-fastapi-backend/spec.md
  - specs/001-phase1-fastapi-backend/checklists/requirements.md
  - history/prompts/001-phase1-fastapi-backend/001-phase1-backend-spec.spec.prompt.md
tests:
  - null
---

## Prompt

You are an expert software architect and full-stack developer. I need you to build a complete Phase 1 backend for "Course Companion FTE" — a Digital Full-Time Equivalent Educational Tutor for the Panaversity Agent Factory Hackathon IV.

Course topic: Modern Python with Typing.

STRICT ARCHITECTURE RULE — ZERO-BACKEND-LLM (NON-NEGOTIABLE):
- Backend must have ZERO LLM API calls
- NO OpenAI, Anthropic, or any other LLM API calls
- NO RAG summarization, prompt orchestration, or agent loops
- ALL intelligent reasoning done by ChatGPT on frontend

Tech stack: FastAPI (Python 3.12+), SQLModel (SQLite dev / PostgreSQL prod),
Cloudflare R2 (local filesystem mock for dev), JWT auth, Docker + docker-compose, uv.

Required 6 features:
1. Content Delivery API (GET /chapters/, GET /chapters/{id}, GET /chapters/{id}/summary)
2. Navigation API (next, previous, related chapters — keyword matching only)
3. Content Search API (case-insensitive substring, no vector/LLM)
4. Rule-Based Quiz API (exact match grading, 70% pass threshold)
5. Progress Tracking API (completion %, streak, study sessions)
6. Freemium Access Gate (free=ch1-3, premium=all, pro=hybrid flag)

[full prompt includes: database models, seed data spec, 4 SKILL.md templates,
ChatGPT App manifest spec, API response format, Docker setup, test requirements,
README requirements, and complete deliverables checklist]

## Response snapshot

Created feature branch `001-phase1-fastapi-backend` and wrote
`specs/001-phase1-fastapi-backend/spec.md` with:

- 6 user stories (P1: Content Delivery + Freemium Gate; P2: Navigation + Quizzes;
  P3: Search + Progress) — each independently testable
- 28 functional requirements (FR-001 to FR-028) covering auth, all 6 features,
  API contract, and Agent Skills requirements
- 8 measurable success criteria including SC-005 (zero LLM audit check) and
  SC-006 (docker-compose + seed data)
- Edge cases for 5 error scenarios
- Clear Out of Scope boundary
- All checklist items passing — ready for `/sp.plan`

## Outcome

- ✅ Impact: Complete Phase 1 spec created; all 6 features and Zero-Backend-LLM
  constraint fully specified with testable acceptance criteria
- 🧪 Tests: Spec checklist all items pass — ready for planning phase
- 📁 Files: specs/001-phase1-fastapi-backend/spec.md,
  specs/001-phase1-fastapi-backend/checklists/requirements.md
- 🔁 Next prompts: /sp.plan to generate architecture plan and data model
- 🧠 Reflection: User provided highly detailed technical spec; translated to
  behavior-focused user stories while preserving all constraints

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): spec checklist — all PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
