---

description: "Task list for Phase 1 — Course Companion FTE Deterministic Backend"
---

# Tasks: Phase 1 — Course Companion FTE Deterministic Backend

**Input**: Design documents from `/specs/001-phase1-fastapi-backend/`
**Prerequisites**: plan.md ✅, spec.md ✅, data-model.md ✅, research.md ✅, contracts/ ✅

**Tests**: Not explicitly requested in spec. Tests are included as core deliverables
per the Hackathon IV checklist requirement and SC-008.

**Organization**: Tasks are grouped by user story to enable independent implementation
and testing of each story.

**Zero-LLM Reminder**: NO task may introduce LLM API calls, RAG logic, or agent loops.
Any import of `openai`, `anthropic`, or LLM libraries is an immediate disqualification.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US6)
- Include exact file paths in descriptions

## Path Conventions

- **Project root**: `course-companion-fte/` under repo root
- **Backend source**: `course-companion-fte/app/`
- **Tests**: `course-companion-fte/tests/`
- **Seed data**: `course-companion-fte/seed_data/`
- **Skills**: `course-companion-fte/app/skills/`

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Create project skeleton, packaging, and containerization config.
No business logic yet — just scaffolding.

- [x] T001 Create `course-companion-fte/` directory and all subdirectories per plan.md structure (`app/models/`, `app/routers/`, `app/services/`, `app/skills/concept-explainer/`, `app/skills/quiz-master/`, `app/skills/socratic-tutor/`, `app/skills/progress-motivator/`, `seed_data/`, `tests/`, `chatgpt_app/`)
- [x] T002 Create `course-companion-fte/pyproject.toml` with uv project config — dependencies: fastapi>=0.115, sqlmodel>=0.0.21, uvicorn[standard]>=0.30, python-jose[cryptography]>=3.3, passlib[bcrypt]>=1.7, pydantic-settings>=2.0, python-multipart>=0.0.9; dev extras: pytest>=8.0, httpx>=0.27, pytest-asyncio>=0.23
- [x] T003 [P] Create `course-companion-fte/Dockerfile` — python:3.12-slim base, install uv, copy project, `uv sync --frozen`, expose port 8000, CMD uvicorn app.main:app --host 0.0.0.0 --port 8000
- [x] T004 [P] Create `course-companion-fte/docker-compose.yml` — service `app` on port 8000 with volume for seed_data and .env file; optional `db` service postgres:16-alpine on port 5432
- [x] T005 [P] Create `course-companion-fte/.env.example` — DATABASE_URL=sqlite:///./course_companion.db, SECRET_KEY=change-me-in-production, ALGORITHM=HS256, ACCESS_TOKEN_EXPIRE_MINUTES=1440, APP_ENV=development
- [x] T006 [P] Create all `__init__.py` files: `course-companion-fte/app/__init__.py`, `app/models/__init__.py`, `app/routers/__init__.py`, `app/services/__init__.py`, `course-companion-fte/tests/__init__.py`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can
be implemented or tested independently.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T007 Create `course-companion-fte/app/config.py` — pydantic-settings `Settings` class with DATABASE_URL, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES fields; `get_settings()` cached function
- [x] T008 Create `course-companion-fte/app/database.py` — SQLModel engine creation from `settings.DATABASE_URL`, `create_db_and_tables()` function, `get_session()` FastAPI dependency yielding Session
- [x] T009 [P] Create `course-companion-fte/app/models/user.py` — `User` SQLModel table with: id (PK), email (unique, indexed), hashed_password, full_name, tier (default="free"), created_at (utcnow), is_active (True); UserCreate and UserPublic Pydantic schemas
- [x] T010 [P] Create `course-companion-fte/app/models/chapter.py` — `Chapter` SQLModel table with: id (PK), title, description, content_markdown (TEXT), order_num (unique), is_free (False), estimated_minutes, tags (TEXT, comma-separated), created_at; ChapterListItem and ChapterDetail Pydantic schemas
- [x] T011 [P] Create `course-companion-fte/app/models/quiz.py` — `Quiz`, `Question`, `QuizAttempt` SQLModel tables per data-model.md; QuestionPublic (no correct_answer), QuizPublic, QuizResult, QuestionResult Pydantic schemas
- [x] T012 [P] Create `course-companion-fte/app/models/progress.py` — `UserProgress`, `StudySession` SQLModel tables per data-model.md; ProgressStats, StudySessionCreate Pydantic schemas
- [x] T013 Create `course-companion-fte/seed_data/chapters.json` — 6 chapters on Modern Python with Typing: ch1 "Introduction to Modern Python" (free, ~350 words content_markdown covering Python 3.10+ features, walrus operator, match statements, structural pattern matching, f-string improvements), ch2 "Type Hints & Annotations" (free, ~350 words on PEP 484/526/604, `int | None`, `list[str]`, `dict[str,int]`, `Final`, `ClassVar`), ch3 "Pydantic for Data Validation" (free, ~350 words on Pydantic v2, `BaseModel`, `Field`, validators, `model_validator`, JSON serialization), ch4 "Advanced Type Patterns" (premium, ~350 words on `Literal`, `TypeGuard`, `TypeAlias`, `ParamSpec`, `Concatenate`, `Annotated`), ch5 "Generics & Protocols" (premium, ~350 words on `TypeVar`, `Generic[T]`, `Protocol`, `runtime_checkable`, structural subtyping), ch6 "Python Typing Best Practices" (premium, ~350 words on gradual typing, `py.typed`, `mypy` config, avoiding `Any`, typing in tests). Each entry includes all fields from data-model.md including tags
- [x] T014 [P] Create `course-companion-fte/seed_data/quizzes.json` — 6 quiz objects (one per chapter, keyed by chapter_order_num), each with 5 questions: mix of multiple_choice (2-3), true_false (1), fill_blank (1-2); all with correct_answer, accepted_synonyms (for fill_blank), and pre-written explanation. 30 total questions. Examples: ch1 q1 "Which Python version introduced structural pattern matching? A) 3.8 B) 3.9 C) 3.10 D) 3.11" correct="C) 3.10"
- [x] T015 Create `course-companion-fte/app/main.py` — FastAPI app factory with lifespan context manager: on startup call `create_db_and_tables()` then `seed_database()` (reads JSON files, inserts only if tables empty); register all 7 routers (auth, chapters, navigation, search, quizzes, progress, access); `GET /health` returning `{"status":"ok","version":"1.0.0"}`; standard response envelope exception handlers
- [x] T016 Create JWT auth utilities inside `course-companion-fte/app/routers/auth.py` — `create_access_token(data)`, `verify_token(token)` using python-jose/HS256; `get_current_user` FastAPI dependency that extracts user from Bearer token; `POST /auth/register` and `POST /auth/login` endpoints per contracts/auth.md; return standard envelope
- [x] T017 Create `course-companion-fte/tests/conftest.py` — `engine` fixture (in-memory SQLite), `session` fixture (creates tables + seeds), `client` fixture (TestClient with session override), `free_user` fixture (registered free user + token), `premium_user` fixture (registered premium user + token), `pro_user` fixture

**Checkpoint**: Foundation ready — user story implementation can now begin in parallel

---

## Phase 3: User Story 1 — Student Accesses Course Content (Priority: P1) 🎯 MVP

**Goal**: Free users get chapters 1–3; premium users get all 6; 403 on premium for free users.

**Independent Test**: `client.get("/chapters/1", headers=free_token)` → 200 with markdown.
`client.get("/chapters/4", headers=free_token)` → 403 upgrade_required.
`client.get("/chapters/4", headers=premium_token)` → 200.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T018 [P] [US1] Write tests in `course-companion-fte/tests/test_chapters.py` — test_list_chapters_returns_all_six, test_get_free_chapter_as_free_user_returns_200, test_get_premium_chapter_as_free_user_returns_403, test_get_premium_chapter_as_premium_user_returns_200, test_chapter_summary_returns_no_content_markdown, test_chapter_not_found_returns_404

### Implementation for User Story 1

- [x] T019 [P] [US1] Create `course-companion-fte/app/services/access_service.py` — `TIER_ACCESS = {"free": {"max_chapter_order": 3, "hybrid_enabled": False}, "premium": {...999}, "pro": {...999, "hybrid_enabled": True}}`; `can_access_chapter(user, chapter) -> bool`; `check_resource_access(user, resource_type, resource_id, session) -> AccessCheck`; `get_tier_info(user, session) -> TierInfo`
- [x] T020 [P] [US1] Create `course-companion-fte/app/services/content_service.py` — `list_chapters(session) -> list[Chapter]`; `get_chapter(chapter_id, user, session) -> Chapter` (raises 403 if tier blocks); `get_chapter_summary(chapter_id, user, session) -> ChapterListItem`
- [x] T021 [US1] Create `course-companion-fte/app/routers/chapters.py` — `GET /chapters/` (list all metadata), `GET /chapters/{chapter_id}` (full content with access check), `GET /chapters/{chapter_id}/summary` (description only) per contracts/chapters.md; all use `get_current_user` dependency; return standard envelope
- [x] T022 [US1] Register chapters router in `course-companion-fte/app/main.py` with prefix `/chapters`

**Checkpoint**: User Story 1 independently testable — `uv run pytest tests/test_chapters.py -v`

---

## Phase 4: User Story 6 — Freemium Gate Controls Content Access (Priority: P1)

**Goal**: `/access/check` and `/access/tier` endpoints work correctly for all tiers.

**Independent Test**: `client.get("/access/check/1/chapter/4", headers=free_token)` → `allowed: false`.
`client.get("/access/tier/1", headers=free_token)` → `tier: "free", max_chapter_order: 3`.

### Tests for User Story 6 ⚠️

- [x] T023 [P] [US6] Write tests in `course-companion-fte/tests/test_access.py` — test_free_user_denied_premium_chapter, test_premium_user_allowed_all_chapters, test_pro_user_has_hybrid_enabled, test_access_tier_returns_correct_limits, test_invalid_resource_type_returns_400, test_own_tier_only (403 for another user's tier)

### Implementation for User Story 6

- [x] T024 [US6] Create `course-companion-fte/app/routers/access.py` — `GET /access/check/{user_id}/{resource_type}/{resource_id}` and `GET /access/tier/{user_id}` per contracts/access.md; enforce that user_id matches token subject (403 otherwise); return standard envelope
- [x] T025 [US6] Register access router in `course-companion-fte/app/main.py` with prefix `/access`

**Checkpoint**: User Stories 1 + 6 (both P1) fully functional — core freemium model works

---

## Phase 5: User Story 4 — Student Takes a Chapter Quiz (Priority: P2)

**Goal**: Fetch quiz without answers, submit answers, receive deterministic score + explanations.

**Independent Test**: Submit all correct answers for chapter 1 → score=100.0, passed=True.
Submit all wrong → score=0.0, passed=False. Per-question: is_correct, correct_answer, explanation.

### Tests for User Story 4 ⚠️

- [x] T026 [P] [US4] Write tests in `course-companion-fte/tests/test_quizzes.py` — test_get_quiz_returns_no_correct_answers, test_submit_all_correct_returns_100_percent, test_submit_all_wrong_returns_0_percent, test_fill_blank_accepts_synonym, test_true_false_case_insensitive, test_pass_threshold_70_percent, test_get_past_attempt_by_id, test_free_user_blocked_from_premium_quiz, test_missing_answer_counted_as_wrong

### Implementation for User Story 4

- [x] T027 [P] [US4] Create `course-companion-fte/app/services/quiz_service.py` — `grade_answer(question, submitted) -> bool` (3 strategies per research.md: MC exact, TF case-insensitive, fill_blank synonym list); `submit_quiz(quiz_id, user_id, answers, session) -> QuizResult` (grades all, computes score%, checks pass_threshold, persists QuizAttempt with results_json, returns QuizResult)
- [x] T028 [US4] Create `course-companion-fte/app/routers/quizzes.py` — `GET /quizzes/{chapter_id}` (questions without correct_answer/accepted_synonyms/explanation), `POST /quizzes/{chapter_id}/submit` (batch grading), `GET /quizzes/{chapter_id}/result/{attempt_id}` per contracts/quizzes.md; access gate check on chapter_id; return standard envelope
- [x] T029 [US4] Register quizzes router in `course-companion-fte/app/main.py` with prefix `/quizzes`

**Checkpoint**: User Story 4 independently testable — `uv run pytest tests/test_quizzes.py -v`

---

## Phase 6: User Story 2 — Student Navigates Between Chapters (Priority: P2)

**Goal**: next/previous/related endpoints return correct metadata with boundary flags.

**Independent Test**: `GET /chapters/6/next` → `{data: null, is_last: true}`.
`GET /chapters/1/previous` → `{data: null, is_first: true}`.
`GET /chapters/2/related` → list of ≤3 chapters with tag overlap.

### Tests for User Story 2 ⚠️

- [x] T030 [P] [US2] Write tests in `course-companion-fte/tests/test_navigation.py` — test_next_chapter_returns_metadata, test_next_from_last_returns_is_last_true, test_previous_from_first_returns_is_first_true, test_related_returns_up_to_3, test_related_uses_tag_overlap_not_llm

### Implementation for User Story 2

- [x] T031 [P] [US2] Add navigation functions to `course-companion-fte/app/services/content_service.py` — `get_next_chapter(chapter_id, session) -> tuple[Chapter|None, bool]`; `get_previous_chapter(chapter_id, session) -> tuple[Chapter|None, bool]`; `get_related_chapters(chapter_id, session) -> list[Chapter]` (tag token overlap algorithm from research.md, top 3)
- [x] T032 [US2] Create `course-companion-fte/app/routers/navigation.py` — `GET /chapters/{chapter_id}/next`, `GET /chapters/{chapter_id}/previous`, `GET /chapters/{chapter_id}/related` per contracts/chapters.md navigation section; return standard envelope with is_last/is_first flags
- [x] T033 [US2] Register navigation router in `course-companion-fte/app/main.py` with prefix `/chapters`

**Checkpoint**: User Story 2 independently testable — `uv run pytest tests/test_navigation.py -v`

---

## Phase 7: User Story 3 — Student Searches for a Concept (Priority: P3)

**Goal**: Case-insensitive keyword search returns excerpts with relevance scores. No LLM.

**Independent Test**: `GET /search?q=pydantic` → ≥1 result with chapter_id, matched_excerpt (≤200 chars), relevance_score.
`GET /search?q=zzznonsense` → `{results: [], total: 0}`.

### Tests for User Story 3 ⚠️

- [x] T034 [P] [US3] Write tests in `course-companion-fte/tests/test_search.py` — test_search_returns_results_for_known_keyword, test_search_case_insensitive, test_search_empty_query_returns_empty, test_search_unknown_keyword_returns_empty, test_section_search_scoped_to_chapter, test_excerpt_max_200_chars, test_relevance_score_is_keyword_count

### Implementation for User Story 3

- [x] T035 [P] [US3] Create `course-companion-fte/app/services/search_service.py` — `search_chapters(query, limit, session) -> list[SearchResult]` (case-insensitive substring count across title+description+content+tags, sort by count desc, excerpt=200 chars around first match); `search_sections(query, chapter_id, session) -> list[SectionResult]` (search within single chapter paragraphs); SearchResult Pydantic schema (chapter_id, chapter_title, matched_excerpt, relevance_score)
- [x] T036 [US3] Create `course-companion-fte/app/routers/search.py` — `GET /search?q=&limit=` and `GET /search/sections?q=&chapter_id=` per contracts/chapters.md search section; return standard envelope; NO LLM imports
- [x] T037 [US3] Register search router in `course-companion-fte/app/main.py` with prefix `/search`

**Checkpoint**: User Story 3 independently testable — `uv run pytest tests/test_search.py -v`

---

## Phase 8: User Story 5 — Student Tracks Their Learning Progress (Priority: P3)

**Goal**: Mark chapters complete, log sessions, compute streak + completion % deterministically.

**Independent Test**: Mark ch1 complete → progress shows 1 completed. Log sessions on 2 consecutive days → streak=2. Free user completion_percentage = 1/3 * 100 = 33.3%.

### Tests for User Story 5 ⚠️

- [x] T038 [P] [US5] Write tests in `course-companion-fte/tests/test_progress.py` — test_mark_chapter_complete, test_mark_chapter_incomplete, test_completion_percentage_free_user_uses_3_not_6, test_streak_zero_days, test_streak_one_day, test_streak_three_consecutive_days, test_streak_broken_streak_resets, test_streak_yesterday_counts, test_session_logged_correctly, test_invalid_duration_returns_400, test_cannot_access_other_user_progress

### Implementation for User Story 5

- [x] T039 [P] [US5] Create `course-companion-fte/app/services/progress_service.py` — `mark_chapter(user_id, chapter_id, is_completed, session) -> UserProgress` (upsert); `log_session(user_id, duration_minutes, chapter_id, session) -> StudySession` (validate duration≥1); `get_progress_summary(user_id, session) -> list[UserProgress]`; `get_stats(user_id, user_tier, session) -> ProgressStats` (completion_percentage = completed/total_accessible*100; current_streak via consecutive-days algorithm from research.md; total_study_time = SUM durations)
- [x] T040 [US5] Create `course-companion-fte/app/routers/progress.py` — `GET /progress/{user_id}`, `PUT /progress/{user_id}/chapters/{chapter_id}`, `GET /progress/{user_id}/stats`, `POST /progress/{user_id}/session` per contracts/progress.md; enforce user_id == token subject; return standard envelope
- [x] T041 [US5] Register progress router in `course-companion-fte/app/main.py` with prefix `/progress`

**Checkpoint**: All 6 user stories (US1–US6) are independently functional and tested

---

## Phase 9: Agent Skills (All Stories Support)

**Purpose**: Create 4 SKILL.md files encoding ChatGPT App educational behavior.
These are static files — no code required.

- [x] T042 [P] Create `course-companion-fte/app/skills/concept-explainer/SKILL.md` — metadata (name, version 1.0.0, trigger_keywords: explain/what is/how does/what are/define/meaning of), Purpose (explain Python typing at learner level), Workflow (fetch /chapters/{id}, search /search?q=, present in 3 levels: beginner analogy/core definition/code example), Response Template, Key Principles (ONLY use API content, no invention, always offer next step)
- [x] T043 [P] Create `course-companion-fte/app/skills/quiz-master/SKILL.md` — metadata (trigger_keywords: quiz/test me/practice/questions/exam), Purpose (guide through quizzes one question at a time), Workflow (GET /quizzes/{chapter_id}, present Q1, collect all answers, POST /submit, display results), Response Templates (starting quiz, after submission), Key Principles (ONE question at a time, batch submit, use pre-written explanations from API only)
- [x] T044 [P] Create `course-companion-fte/app/skills/socratic-tutor/SKILL.md` — metadata (trigger_keywords: help me think/I'm stuck/I don't understand/guide me), Purpose (guide to discovery via questions, not answers), Workflow (search content, 4-level question progression), Key Principles (never give answer in first 2 exchanges, max 4 Socratic rounds, always end with content from API)
- [x] T045 [P] Create `course-companion-fte/app/skills/progress-motivator/SKILL.md` — metadata (trigger_keywords: my progress/streak/how am I doing/stats/achievement), Purpose (celebrate achievements with live data), Workflow (GET /progress/{user_id}/stats, identify milestones, present with enthusiasm), Response Template (with badge milestones), Key Principles (always use LIVE stats, celebrate small wins, end with specific next step)

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, manifest, final validation.

- [x] T046 [P] Create `course-companion-fte/chatgpt_app/openapi_manifest.yaml` — full OpenAPI 3.0 spec covering all 7 router groups (auth, chapters, navigation, search, quizzes, progress, access) with all endpoints, request/response schemas, Bearer auth security scheme, server URL `http://localhost:8000`
- [x] T047 [P] Create `course-companion-fte/README.md` — project overview (Modern Python with Typing, Zero-Backend-LLM architecture), quick start (docker-compose + local uv), API docs URL, env vars table, seed data description, zero-LLM explanation (why backend is deterministic), how ChatGPT App connects (OpenAPI manifest), deliverables checklist
- [x] T048 Run zero-LLM audit in `course-companion-fte/app/` — execute `grep -r "openai\|anthropic\|claude\|llm\|gpt" app/` — MUST return empty output; fix any violations before proceeding
- [x] T049 Run full test suite — execute `uv run pytest tests/ -v` from `course-companion-fte/`; all tests must pass; fix failures before considering done
- [x] T050 Verify docker-compose startup — execute `docker-compose up --build` in `course-companion-fte/`; confirm `GET /health` returns 200; confirm `GET /chapters/` returns 6 chapters; confirm seed data loaded
- [x] T051 [P] Update `course-companion-fte/app/models/__init__.py` to import all models (needed for SQLModel table creation) and `course-companion-fte/app/services/__init__.py` for clean imports

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Foundational — no story dependencies
- **US6 (Phase 4)**: Depends on Foundational — builds on access_service from US1
- **US4 (Phase 5)**: Depends on Foundational — no dependency on US1/US6
- **US2 (Phase 6)**: Depends on Foundational — no dependency on US1/US4/US6
- **US3 (Phase 7)**: Depends on Foundational — no dependency on other stories
- **US5 (Phase 8)**: Depends on Foundational — no dependency on other stories
- **Skills (Phase 9)**: Can start after Phase 1 — static files only
- **Polish (Phase 10)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (P1)**: Can start after Foundational — MVP starting point
- **US6 (P1)**: Uses `access_service` created in US1 — start after T019
- **US4 (P2)**: Fully independent from US1/US6 after Foundational
- **US2 (P2)**: Fully independent from US1/US6 after Foundational
- **US3 (P3)**: Fully independent from all other stories after Foundational
- **US5 (P3)**: Fully independent from all other stories after Foundational

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Services before routers
- Router before main.py registration
- Commit after each story's checkpoint

### Parallel Opportunities

- All Phase 1 [P] tasks can run simultaneously
- T009, T010, T011, T012 (models) can all run in parallel
- T013 and T014 (seed data files) can run in parallel
- After Foundational: US4, US2, US3, US5 can all proceed in parallel
- Phase 9 skills (T042–T045) all run in parallel
- Phase 10 T046, T047, T051 can run in parallel

---

## Parallel Example: Foundational Phase

```bash
# Run all model creation tasks in parallel (different files):
Task: "Create app/models/user.py"        (T009)
Task: "Create app/models/chapter.py"     (T010)
Task: "Create app/models/quiz.py"        (T011)
Task: "Create app/models/progress.py"   (T012)

# Run seed data tasks in parallel:
Task: "Create seed_data/chapters.json"   (T013)
Task: "Create seed_data/quizzes.json"    (T014)
```

## Parallel Example: After Foundational Complete

```bash
# All independent stories can proceed together (if staffed):
Developer A: Phase 3 (US1) + Phase 4 (US6)
Developer B: Phase 5 (US4)
Developer C: Phase 6 (US2) + Phase 7 (US3)
Developer D: Phase 8 (US5) + Phase 9 (Skills)
```

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: User Story 1 (content delivery)
4. **STOP and VALIDATE**: `uv run pytest tests/test_chapters.py -v` — all green
5. Demo: ChatGPT App can fetch and display chapter content

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. US1 + US6 (P1) → Free/premium gate working → Demo MVP
3. US4 + US2 (P2) → Quizzes + navigation → Demo learning flow
4. US3 + US5 (P3) → Search + progress → Demo full feature set
5. Skills + Polish → Hackathon submission ready

### Task Count Summary

| Phase | Tasks | Parallel |
|-------|-------|---------|
| Phase 1: Setup | 6 | 4 |
| Phase 2: Foundational | 11 | 6 |
| Phase 3: US1 Content | 5 | 3 |
| Phase 4: US6 Access Gate | 3 | 1 |
| Phase 5: US4 Quizzes | 4 | 2 |
| Phase 6: US2 Navigation | 4 | 2 |
| Phase 7: US3 Search | 4 | 2 |
| Phase 8: US5 Progress | 4 | 2 |
| Phase 9: Skills | 4 | 4 |
| Phase 10: Polish | 6 | 3 |
| **TOTAL** | **51** | **29** |

---

## Notes

- [P] tasks = different files, no pending dependencies
- [US#] maps each task to its user story for traceability
- Every user story is independently completable and testable after Foundational phase
- Zero-LLM: T048 is a mandatory audit step — do not skip
- Commit after each checkpoint
- Stop at any checkpoint to validate the story independently
- Avoid: vague tasks, same-file conflicts in parallel tasks, cross-story deps that break independence
