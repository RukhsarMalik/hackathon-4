# Course Companion FTE — Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    USERS (Students)                              │
└──────────────────┬──────────────────────┬───────────────────────┘
                   │                      │
         ┌─────────▼──────────┐  ┌────────▼────────────┐
         │  ChatGPT App       │  │  Next.js Web App     │
         │  (Phase 1 & 2)     │  │  (Phase 3)           │
         │  GPT System Prompt │  │  localhost:3000       │
         │  + SKILL.md files  │  │  TanStack Query      │
         │  + OpenAPI Manifest│  │  Zustand + shadcn/ui │
         └─────────┬──────────┘  └────────┬─────────────┘
                   │                      │
                   └──────────┬───────────┘
                              │ HTTP / JWT Bearer
                   ┌──────────▼───────────────────────────────┐
                   │         FastAPI Backend                    │
                   │         localhost:8000                     │
                   │                                            │
                   │  ┌─────────────────────────────────────┐  │
                   │  │  PHASE 1 — Zero-Backend-LLM (FREE)  │  │
                   │  │                                     │  │
                   │  │  POST /auth/register                │  │
                   │  │  POST /auth/login                   │  │
                   │  │  GET  /auth/me                      │  │
                   │  │  GET  /chapters/                    │  │
                   │  │  GET  /chapters/{id}                │  │
                   │  │  GET  /chapters/{id}/next           │  │
                   │  │  GET  /chapters/{id}/previous       │  │
                   │  │  GET  /search?q=                    │  │
                   │  │  GET  /quizzes/{chapter_id}         │  │
                   │  │  POST /quizzes/{id}/submit          │  │
                   │  │  GET  /progress/{user_id}           │  │
                   │  │  PUT  /progress/{id}/chapters/{id}  │  │
                   │  │  GET  /progress/{id}/stats          │  │
                   │  │  POST /progress/{id}/session        │  │
                   │  │  GET  /access/check/{...}           │  │
                   │  │  GET  /access/tier/{user_id}        │  │
                   │  │                                     │  │
                   │  │  ✅ ZERO LLM CALLS                  │  │
                   │  │  ✅ Rule-based quiz grading          │  │
                   │  │  ✅ Keyword search                   │  │
                   │  │  ✅ Freemium tier gating             │  │
                   │  └─────────────────────────────────────┘  │
                   │                                            │
                   │  ┌─────────────────────────────────────┐  │
                   │  │  PHASE 2 — Hybrid Intelligence (PRO)│  │
                   │  │                                     │  │
                   │  │  POST /hybrid/learning-path/generate│  │
                   │  │  GET  /hybrid/learning-path/current │  │
                   │  │  GET  /hybrid/assessments/{id}/q's  │  │
                   │  │  POST /hybrid/assessments/{id}/sub  │  │
                   │  │  GET  /hybrid/my-usage              │  │
                   │  │                                     │  │
                   │  │  ⚡ Pro tier gated                   │  │
                   │  │  ⚡ User-initiated only              │  │
                   │  │  ⚡ Cost tracked per user            │  │
                   │  └──────────────┬──────────────────────┘  │
                   │                 │                          │
                   │  ┌──────────────▼──────────────────────┐  │
                   │  │  PHASE 3 — Web Chat (Web Only)      │  │
                   │  │                                     │  │
                   │  │  POST /chat  → OpenAI gpt-4o-mini   │  │
                   │  │                                     │  │
                   │  │  ⚡ Web App floating assistant only  │  │
                   │  │  ⚡ NOT in ChatGPT App backend       │  │
                   │  └──────────────┬──────────────────────┘  │
                   │                 │                          │
                   │  ┌──────────────▼──────────────────────┐  │
                   │  │  ADMIN (Separate Auth)              │  │
                   │  │                                     │  │
                   │  │  POST /admin/costs/login            │  │
                   │  │  GET  /admin/costs/summary          │  │
                   │  │  GET  /admin/costs/users            │  │
                   │  │  PUT  /admin/costs/set-tier/{id}    │  │
                   │  └─────────────────────────────────────┘  │
                   │                                            │
                   └──────────────┬─────────────────────────────┘
                                  │
                   ┌──────────────▼─────────────────────────────┐
                   │  SQLite Database (Dev)                      │
                   │  PostgreSQL-compatible Schema (Prod)        │
                   │                                             │
                   │  Tables: User, Chapter, Quiz, Question,     │
                   │  QuizAttempt, UserProgress, StudySession,   │
                   │  LLMCostLog, LearningPath, OpenQuestion,    │
                   │  LLMAssessmentAttempt                       │
                   └─────────────────────────────────────────────┘
                                  │
                   ┌──────────────▼─────────────────────────────┐
                   │  External APIs (Phase 2 & 3 only)           │
                   │                                             │
                   │  OpenAI  → gpt-4o-mini (chat proxy)        │
                   │  OpenAI  → gpt-4o (adaptive learning path) │
                   │  OpenAI  → gpt-4o (LLM assessments)        │
                   └─────────────────────────────────────────────┘
```

---

## Tier Access Control

```
FREE tier
  ├── Chapters 1-3 only
  ├── Quizzes 1-3 only
  ├── Basic progress tracking
  └── ChatGPT tutoring (via GPT system prompt)

PREMIUM tier
  ├── All 6 chapters
  ├── All 6 quizzes
  └── Full progress dashboard

PRO tier
  ├── Everything in Premium
  ├── Adaptive Learning Path (LLM)
  ├── AI Assessments (LLM graded)
  └── AI Usage dashboard
```

---

## ChatGPT App Architecture (Phase 1 & 2)

```
Student in ChatGPT
       ↓
  GPT System Prompt (gpt_instructions.md)
  + SKILL.md files loaded as knowledge:
    ├── concept-explainer.SKILL.md
    ├── quiz-master.SKILL.md
    ├── socratic-tutor.SKILL.md
    └── progress-motivator.SKILL.md
       ↓
  ChatGPT calls Backend APIs (OpenAPI Manifest)
       ↓
  FastAPI Backend (deterministic, zero-LLM in Phase 1)
```

---

## Zero-LLM Compliance

| Phase | Backend LLM Calls | Status |
|-------|------------------|--------|
| Phase 1 endpoints | 0 | ✅ Compliant |
| Phase 2 hybrid endpoints | Yes (pro-gated, user-initiated) | ✅ Compliant |
| Phase 3 chat endpoint | Yes (web app only, not in ChatGPT App) | ✅ Compliant |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Web Frontend | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| State Management | Zustand (auth), TanStack Query (server state) |
| Backend | FastAPI 0.115+, Python 3.12 |
| Auth | JWT (python-jose), bcrypt (passlib) |
| ORM | SQLModel |
| Database | SQLite (dev), PostgreSQL-compatible |
| AI (Phase 2+) | OpenAI GPT-4o / GPT-4o-mini |
| ChatGPT App | OpenAI GPT App with custom Actions |
| Deployment | Docker + docker-compose |
