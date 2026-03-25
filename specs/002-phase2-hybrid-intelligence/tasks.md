# Tasks: Phase 2 — Hybrid Intelligence (Pro Features)

**Input**: Design documents from `/specs/002-phase2-hybrid-intelligence/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/openapi.yaml ✅, quickstart.md ✅

**Tests**: Test tasks are included (Phase 2 spec requires full test coverage per hackathon deliverables checklist).

**Organization**: Tasks grouped by user story enabling independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Which user story (US1–US5) maps to spec.md user stories
- Exact file paths included in every task description

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add Phase 2 dependency, environment variables, and configuration to existing Phase 1 project.

- [X] T001 Add `anthropic>=0.49` to dependencies in `course-companion-fte/pyproject.toml` (run `uv add anthropic` in project dir)
- [X] T002 [P] Add Phase 2 env vars to `course-companion-fte/.env.example`: `ANTHROPIC_API_KEY`, `HYBRID_MONTHLY_LIMIT_USD=5.0`, `HYBRID_FEATURES_ENABLED=true`, `LLM_MODEL=claude-sonnet-4-20250514`, `LLM_MAX_TOKENS_PATH=1500`, `LLM_MAX_TOKENS_ASSESSMENT=800`
- [X] T003 [P] Add Phase 2 settings fields to `course-companion-fte/app/config.py`: `anthropic_api_key: str`, `hybrid_monthly_limit_usd: float = 5.0`, `llm_model: str = "claude-sonnet-4-20250514"`, `llm_max_tokens_path: int = 1500`, `llm_max_tokens_assessment: int = 800`

**Checkpoint**: `uv sync` completes without error; `anthropic` importable in Python.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: All 4 new SQLModel tables, the pro-tier dependency, seed data, and the cost tracker — must be complete before ANY user story can be implemented.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T004 Create hybrid package skeleton: `app/models/hybrid/__init__.py`, `app/services/hybrid/__init__.py`, `app/routers/hybrid/__init__.py` (all empty `__init__.py` files in `course-companion-fte/`)
- [X] T005 Create `course-companion-fte/app/models/hybrid/cost_log.py`: `LLMCostLog(SQLModel, table=True)` with fields: `id`, `user_id` (FK→user.id, indexed), `feature` (str), `called_at` (datetime, default utcnow, indexed), `input_tokens`, `output_tokens`, `total_tokens`, `cost_usd`, `model` (default from settings)
- [X] T006 [P] Create `course-companion-fte/app/models/hybrid/learning_path.py`: `LearningPath(SQLModel, table=True)` with all fields from data-model.md — `id`, `user_id` (FK→user.id, indexed), `generated_at`, `quiz_scores_json`, `completed_chapters_json`, `weak_areas_json`, `recommended_path_json`, `reasoning`, `estimated_completion_days`, `key_focus_areas_json`, `encouragement`, `tokens_used`, `cost_usd`, `model_used`, `is_active=True`
- [X] T007 [P] Create `course-companion-fte/app/models/hybrid/llm_assessment.py`: `OpenQuestion(SQLModel, table=True)` with `id`, `chapter_id` (FK→chapter.id, indexed), `question_text`, `expected_concepts`, `rubric`, `max_points=10`, `difficulty`; and `LLMAssessmentAttempt(SQLModel, table=True)` with all fields from data-model.md
- [X] T008 Create `course-companion-fte/app/dependencies.py`: `require_pro_tier(current_user: User = Depends(get_current_user)) -> User` — imports `get_current_user` from `app.routers.auth`; raises `HTTPException(403, {"error_code": "pro_required", "message": "...", "upgrade_url": "/pricing", "current_tier": current_user.tier})` if `current_user.tier != "pro"`
- [X] T009 Create `course-companion-fte/seed_data/open_questions.json`: 18 open questions — 3 per chapter for all 6 Modern Python chapters; each with `chapter_id`, `question_text`, `expected_concepts` (list), `rubric` (dict with criterion→points+description), `max_points=10`, `difficulty` (beginner/intermediate/advanced)
- [X] T010 Update `course-companion-fte/app/main.py`: (a) import all 4 hybrid models (`LearningPath`, `OpenQuestion`, `LLMAssessmentAttempt`, `LLMCostLog`) before `create_db_and_tables()` call; (b) add `seed_open_questions(session)` function that loads `seed_data/open_questions.json` and inserts rows if `OpenQuestion` table is empty; (c) call it in the lifespan startup hook
- [X] T011 Create `course-companion-fte/app/services/hybrid/llm_cost_tracker.py`: `log_cost(user_id, feature, input_tokens, output_tokens, cost_usd, db)` inserts `LLMCostLog`; `check_cost_limit(user_id, db, limit_usd)` queries `SUM(cost_usd)` for current calendar month and raises `HTTPException(429, {"error_code": "monthly_limit_exceeded", ...})` if sum >= limit

**Checkpoint**: Run `uv run python -c "from app.models.hybrid.cost_log import LLMCostLog; print('OK')"` — should print OK. Run `uv run python -c "from app.dependencies import require_pro_tier; print('OK')"` — should print OK.

---

## Phase 3: User Story 1 — Pro Student Generates Adaptive Learning Path (Priority: P1) 🎯 MVP

**Goal**: Pro users can generate, retrieve, and manage their personalized AI learning paths. Non-pro users are blocked.

**Independent Test**: POST `/hybrid/learning-path/generate` with a pro user JWT → returns 200 with structured path; free user JWT → returns 403. GET `/hybrid/learning-path/current` returns the stored path without making another LLM call.

### Tests for User Story 1

- [X] T012 [P] [US1] Create `course-companion-fte/tests/test_adaptive_path.py` with test fixtures: pro user, free user, premium user; mock for `anthropic.Anthropic` that returns valid JSON path response with `input_tokens=500`, `output_tokens=200`
- [X] T013 [P] [US1] Add test `test_adaptive_path_blocked_for_free_user` in `tests/test_adaptive_path.py`: POST `/hybrid/learning-path/generate` with free user token → assert 403, `error_code == "pro_required"`
- [X] T014 [P] [US1] Add test `test_adaptive_path_blocked_for_premium_user` in `tests/test_adaptive_path.py`: POST `/hybrid/learning-path/generate` with premium user token → assert 403
- [X] T015 [P] [US1] Add test `test_adaptive_path_works_for_pro_user` in `tests/test_adaptive_path.py`: mock Anthropic, POST `/hybrid/learning-path/generate` with pro token → assert 200, response has `recommended_path`, `reasoning`, `cost_usd > 0`
- [X] T016 [P] [US1] Add test `test_adaptive_path_stores_cost` in `tests/test_adaptive_path.py`: after successful generate, GET `/admin/costs/summary` → assert total_requests >= 1 and cost_usd > 0
- [X] T017 [P] [US1] Add test `test_adaptive_path_monthly_limit` in `tests/test_adaptive_path.py`: insert `LLMCostLog` row with `cost_usd=5.0` for current month for pro user, POST generate → assert 429, `error_code == "monthly_limit_exceeded"`, assert no new `LLMCostLog` row added
- [X] T018 [P] [US1] Add test `test_adaptive_path_current_and_history` in `tests/test_adaptive_path.py`: after generate, GET `/hybrid/learning-path/current` → 200; GET `/hybrid/learning-path/history` → list with 1 item; DELETE `/hybrid/learning-path/{id}` → 200; GET `/hybrid/learning-path/current` → 404

### Implementation for User Story 1

- [X] T019 [US1] Create `course-companion-fte/app/services/hybrid/adaptive_path_service.py`: helper functions `get_user_quiz_scores(user_id, db) -> dict[int, float]` (query `QuizAttempt` joined `Quiz`, latest per chapter), `get_completed_chapters(user_id, db) -> list[int]` (query `UserProgress` where `is_completed=True`), `get_time_per_chapter(user_id, db) -> dict[int, int]` (sum `StudySession.duration_minutes` per `chapter_id`), `format_course_structure(chapters) -> str`
- [X] T020 [US1] Add `ADAPTIVE_PATH_PROMPT` template string and `generate_adaptive_path(user_id, include_reasoning, db) -> LearningPath` to `course-companion-fte/app/services/hybrid/adaptive_path_service.py`: gather data → build prompt → call `anthropic.Anthropic().messages.create(model=settings.llm_model, max_tokens=settings.llm_max_tokens_path, messages=[...])` → parse JSON with fallback → call `log_cost()` → insert and return `LearningPath`
- [X] T021 [US1] Create `course-companion-fte/app/routers/hybrid/adaptive_path.py`: router with prefix="" (prefix set in main.py); 4 endpoints: `POST /generate` (calls `generate_adaptive_path`, `Depends(require_pro_tier)`), `GET /current` (query latest active LearningPath for user), `GET /history` (all LearningPaths for user), `DELETE /{path_id}` (set `is_active=False`); all responses use `{"success": True, "data": ...}` format
- [X] T022 [US1] Update `course-companion-fte/app/main.py`: add `from app.routers.hybrid import adaptive_path` and `app.include_router(adaptive_path.router, prefix="/hybrid/learning-path", tags=["Hybrid - Adaptive Path (Pro Only)"])`

**Checkpoint**: `uv run pytest tests/test_adaptive_path.py -v` — all tests pass. Manual: `curl -X POST /hybrid/learning-path/generate` with pro token returns structured path.

---

## Phase 4: User Story 2 — Pro Student Submits Written Answer for AI Grading (Priority: P1)

**Goal**: Pro users can fetch open questions per chapter and submit written answers for AI-graded feedback. Rubric is never exposed. Answers validated at 50–2000 chars.

**Independent Test**: GET `/hybrid/assessments/1/questions` with pro token → list of questions without rubric. POST `/hybrid/assessments/1/submit` with `{"answer": "...50+ chars..."}` → 200 with score, strengths, improvements, missing_concepts, feedback, hint. Short answer → 422.

### Tests for User Story 2

- [X] T023 [P] [US2] Create test fixtures in `course-companion-fte/tests/test_llm_assessment.py`: pro/free user fixtures; mock Anthropic returning valid assessment JSON with `score=7.5`, `passed=true`, `strengths=[...]`, etc.
- [X] T024 [P] [US2] Add test `test_llm_assessment_blocked_for_non_pro` in `tests/test_llm_assessment.py`: POST `/hybrid/assessments/1/submit` with free user token → assert 403
- [X] T025 [P] [US2] Add test `test_llm_assessment_answer_too_short` in `tests/test_llm_assessment.py`: POST `/hybrid/assessments/1/submit` with pro token, answer = "too short" (< 50 chars) → assert 422
- [X] T026 [P] [US2] Add test `test_llm_assessment_answer_too_long` in `tests/test_llm_assessment.py`: answer = "x" * 2001 → assert 422
- [X] T027 [P] [US2] Add test `test_llm_assessment_grading_works` in `tests/test_llm_assessment.py`: mock Anthropic, POST valid 100-char answer → assert 200, response has `score`, `passed`, `strengths`, `improvements`, `missing_concepts`, `detailed_feedback`, `model_answer_hint`, `cost_usd > 0`; assert `rubric` and `expected_concepts` NOT in response
- [X] T028 [P] [US2] Add test `test_llm_assessment_stores_attempt` in `tests/test_llm_assessment.py`: after submit, GET `/hybrid/assessments/attempts/my` → list has 1 item; GET `/hybrid/assessments/attempts/{id}` → full detail
- [X] T029 [P] [US2] Add test `test_llm_assessment_cost_logged` in `tests/test_llm_assessment.py`: after submit, query `LLMCostLog` directly → 1 entry with `feature="llm_assessment"`, `cost_usd > 0`

### Implementation for User Story 2

- [X] T030 [US2] Create `course-companion-fte/app/services/hybrid/llm_assessment_service.py`: `LLM_ASSESSMENT_PROMPT` template string and `grade_assessment(question_id, student_answer, user_id, db) -> LLMAssessmentAttempt` — get question → build prompt → call Anthropic → parse JSON → `log_cost()` → insert and return `LLMAssessmentAttempt`; add `SubmitAnswerRequest(BaseModel)` Pydantic model with `answer: str` and `@validator` for min/max length (50–2000)
- [X] T031 [US2] Create `course-companion-fte/app/routers/hybrid/llm_assessment.py` (assessment routes): `GET /{chapter_id}/questions` returns `OpenQuestionPublic` (excludes `rubric`, `expected_concepts`); `POST /{question_id}/submit` calls `grade_assessment`, validates answer length; `GET /attempts/my` returns user's attempts; `GET /attempts/{attempt_id}` returns one attempt; all with `Depends(require_pro_tier)` and `{"success": True, "data": ...}` format
- [X] T032 [US2] Update `course-companion-fte/app/main.py`: add `from app.routers.hybrid import llm_assessment` and `app.include_router(llm_assessment.router, prefix="/hybrid/assessments", tags=["Hybrid - LLM Assessments (Pro Only)"])`

**Checkpoint**: `uv run pytest tests/test_llm_assessment.py -v` — all tests pass. Manual: GET `/hybrid/assessments/1/questions` returns questions without rubric field.

---

## Phase 5: User Story 3 — Non-Pro Gate Enforcement (Priority: P2)

**Goal**: All hybrid endpoints reject free and premium users with 403 `pro_required`. This leverages the `require_pro_tier` dependency already created in Phase 2; this phase focuses on explicit test coverage.

**Independent Test**: Authenticated requests from free and premium tier users to all `/hybrid/*` endpoints return 403 with `error_code: pro_required`.

### Tests for User Story 3

- [X] T033 [P] [US3] Add parametrized test `test_pro_gate_adaptive_path_all_endpoints` in `course-companion-fte/tests/test_adaptive_path.py`: for each of [free_token, premium_token], test POST `/hybrid/learning-path/generate`, GET `/hybrid/learning-path/current`, GET `/hybrid/learning-path/history` → all return 403 with `error_code=="pro_required"` and `current_tier` in response body
- [X] T034 [P] [US3] Add parametrized test `test_pro_gate_assessment_all_endpoints` in `course-companion-fte/tests/test_llm_assessment.py`: for each of [free_token, premium_token], test GET `/hybrid/assessments/1/questions`, POST `/hybrid/assessments/1/submit`, GET `/hybrid/assessments/attempts/my` → all return 403

**Checkpoint**: `uv run pytest tests/test_adaptive_path.py tests/test_llm_assessment.py -k "gate" -v` — all pro gate tests pass.

---

## Phase 6: User Stories 4 & 5 — Cost Tracking Endpoints (Priority: P2/P3)

**Goal**: Pro users can view their own usage stats. Admin can view all LLM costs by feature/user/day. Monthly limit is enforced and visible.

**Independent Test**: After 2 LLM calls, GET `/hybrid/my-usage` shows `requests_today >= 2`; GET `/admin/costs/summary` shows `total_requests >= 2` with breakdown by feature.

### Tests for User Stories 4 & 5

- [X] T035 [P] [US4] Create `course-companion-fte/tests/test_cost_tracking.py` with test `test_cost_log_created`: insert LLMCostLog directly, GET `/admin/costs/summary` → assert `total_requests >= 1`, `total_cost_usd > 0`
- [X] T036 [P] [US4] Add test `test_user_usage_endpoint` in `tests/test_cost_tracking.py`: insert 2 `LLMCostLog` rows for pro user, GET `/hybrid/my-usage` with pro token → assert `requests_today >= 2`, `cost_this_month > 0`, `remaining_usd < 5.0`
- [X] T037 [P] [US5] Add test `test_admin_cost_summary` in `tests/test_cost_tracking.py`: insert rows for 2 features + 2 users, GET `/admin/costs/summary` → assert `by_feature` has 2 items, `by_user` has 2 items; confirm no auth required (no token needed)
- [X] T038 [P] [US5] Add test `test_admin_cost_user_breakdown` in `tests/test_cost_tracking.py`: GET `/admin/costs/user/{user_id}` → assert per-feature breakdown for that user

### Implementation for User Stories 4 & 5

- [X] T039 [US4] Create `course-companion-fte/app/routers/hybrid/cost_admin.py`: `GET /hybrid/my-usage` (pro tier required — `Depends(require_pro_tier)`) returns `requests_today`, `tokens_this_month`, `cost_this_month`, `monthly_limit_usd`, `remaining_usd`; `GET /admin/costs/summary` (no auth) returns totals + `by_feature` + `by_user` + `by_day` aggregations over `LLMCostLog`; `GET /admin/costs/user/{user_id}` (no auth) returns per-feature breakdown for user
- [X] T040 [US4] Update `course-companion-fte/app/main.py`: import `cost_admin` router; `app.include_router(cost_admin.usage_router, prefix="", tags=["Hybrid - Usage"])` for `/hybrid/my-usage`; `app.include_router(cost_admin.admin_router, prefix="/admin/costs", tags=["Admin - Cost Tracking"])` for admin endpoints

**Checkpoint**: `uv run pytest tests/test_cost_tracking.py -v` — all tests pass. Manual: GET `/admin/costs/summary` without auth returns JSON breakdown.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Skills, cost analysis doc, regression verification, and final validation.

- [X] T041 [P] Create `course-companion-fte/app/skills/adaptive-path-explainer/SKILL.md`: metadata (`name: adaptive-path-explainer`, `version: 1.0.0`, `trigger_keywords`, `tier_required: pro`); Purpose; Workflow (check pro tier → GET /hybrid/learning-path/current → present or offer to generate); two Response Templates (presenting path with HIGH/MEDIUM/LOW priority sections; not-pro upgrade message); Key Principles (never auto-generate, show cost ~$0.02, re-generate only if >2 new chapters)
- [X] T042 [P] Create `course-companion-fte/app/skills/llm-assessment-guide/SKILL.md`: metadata (`name: llm-assessment-guide`, `version: 1.0.0`, `trigger_keywords`, `tier_required: pro`); Purpose; Workflow (fetch questions → present one → collect answer → submit → present AI feedback); Response Templates (presenting question with tips; presenting results with score/strengths/improvements/hint); Key Principles (remind cost ~$0.014, max 3 re-submits, never add own evaluation)
- [X] T043 Create `course-companion-fte/docs/phase2_cost_analysis.md`: Feature A table (model, avg input/output tokens, cost/request, frequency, monthly cost for 100 users); Feature B table; Total monthly infra cost table; "Why LLM is justified" paragraphs for each feature; Cost Guardrails section
- [X] T044 Run full regression: `uv run pytest tests/ -v` — confirm all Phase 1 tests (test_auth, test_chapters, test_navigation, test_quizzes, test_progress, test_search, test_access) still pass; confirm Phase 2 tests all pass; record pass/fail counts in a comment in this file
- [X] T045 [P] Update `course-companion-fte/app/main.py` health endpoint: add `"hybrid_features": settings.hybrid_features_enabled` to the `/health` response dict

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately; T002 and T003 can run in parallel with T001
- **Foundational (Phase 2)**: Depends on Setup completion (T001–T003); T006 and T007 can run in parallel after T004; T008–T011 after T004
- **US1 (Phase 3)**: Depends on all of Foundational (Phase 2); T012–T018 tests can all run in parallel; T019→T020→T021→T022 sequential
- **US2 (Phase 4)**: Depends on all of Foundational (Phase 2); independent of US1 (different service + router files); T023–T029 tests in parallel; T030→T031→T032 sequential
- **US3 (Phase 5)**: Depends on US1 Phase 3 and US2 Phase 4 (needs routers to exist); T033 and T034 in parallel
- **US4+US5 (Phase 6)**: Depends on Foundational (Phase 2) for LLMCostLog; T035–T038 tests in parallel; T039→T040 sequential
- **Polish (Phase 7)**: Depends on all user story phases complete; T041, T042, T043 in parallel

### User Story Dependencies

- **US1 (P1)**: Starts after Foundational — no dependency on US2
- **US2 (P1)**: Starts after Foundational — no dependency on US1 (different files throughout)
- **US3 (P2)**: Depends on US1 and US2 routers being registered in main.py
- **US4+US5 (P2/P3)**: Cost tracker (llm_cost_tracker.py) is Foundational; the read endpoints (cost_admin.py) can be built any time after Foundational
- **Polish**: Depends on all user stories complete

### Within Each User Story

- Tests written before (or alongside) implementation
- Models before services, services before routers, routers before main.py registration
- Each story complete and passing its tests before moving to next story

### Parallel Opportunities

- T002, T003 parallel with each other (different files)
- T006, T007 parallel with each other (different model files)
- All test tasks in a phase (marked [P]) can be written simultaneously
- US1 (Phase 3) and US4+US5 (Phase 6 cost endpoints) can be developed in parallel by different developers after Foundational completes
- US2 (Phase 4) can be developed in parallel with US1 (Phase 3) — entirely different service + router files
- T041, T042, T043 all parallel (different files)

---

## Parallel Example: User Story 1 (Phase 3)

```bash
# Write all tests in parallel (different test functions, same file is fine — assign to one dev):
Task: "T012 — Create test file with fixtures"
Task: "T013 — test_blocked_for_free_user"
Task: "T014 — test_blocked_for_premium_user"
Task: "T015 — test_works_for_pro_user"
Task: "T016 — test_stores_cost"
Task: "T017 — test_monthly_limit"
Task: "T018 — test_current_and_history"

# Then implement sequentially:
T019 → T020 → T021 → T022
```

## Parallel Example: User Stories 1 & 2 (after Foundational)

```bash
# Developer A — User Story 1:
T012–T022 (adaptive_path_service.py + adaptive_path.py router)

# Developer B — User Story 2 (simultaneously):
T023–T032 (llm_assessment_service.py + llm_assessment.py router)

# Merge when both complete — no file conflicts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only — Adaptive Path)

1. Complete Phase 1: Setup (T001–T003)
2. Complete Phase 2: Foundational (T004–T011) — CRITICAL, blocks all stories
3. Complete Phase 3: User Story 1 (T012–T022) — write tests first
4. **STOP and VALIDATE**: `uv run pytest tests/test_adaptive_path.py -v`
5. Manual test: generate path with real Anthropic key, check cost log
6. Demo: adaptive path feature working end-to-end

### Incremental Delivery

1. Setup + Foundational → Base ready, pro gate working
2. US1 complete → Adaptive path MVP working, cost tracked
3. US2 complete → LLM assessment working, cost tracked
4. US3 tested → Pro gate explicitly verified
5. US4+US5 complete → Cost dashboard working
6. Polish → SKILL.md files, cost analysis doc, regression verified
7. **Full hackathon deliverable ready**

### Parallel Team Strategy

With 2 developers after Foundational:
- Dev A: US1 (T012–T022)
- Dev B: US2 (T023–T032) + start US4+US5 (T035–T040)
- Merge and both complete US3 tests together (T033–T034)
- Together: Polish (T041–T045)

---

## Task Summary

| Phase | Tasks | Parallelizable | User Story |
|-------|-------|---------------|------------|
| Phase 1: Setup | T001–T003 | T002, T003 | — |
| Phase 2: Foundational | T004–T011 | T006, T007 | — |
| Phase 3: US1 | T012–T022 | T012–T018 (tests) | US1 |
| Phase 4: US2 | T023–T032 | T023–T029 (tests) | US2 |
| Phase 5: US3 | T033–T034 | T033, T034 | US3 |
| Phase 6: US4+US5 | T035–T040 | T035–T038 (tests) | US4, US5 |
| Phase 7: Polish | T041–T045 | T041, T042, T043 | — |
| **Total** | **45 tasks** | **~26 parallelizable** | |

**Suggested MVP scope**: Phases 1–3 (US1 complete) = 22 tasks, delivers full Adaptive Learning Path feature with pro gate and cost tracking.

---

## Notes

- All test tasks use `unittest.mock.patch("anthropic.Anthropic")` — no real API calls in CI
- Each Phase ends with a runnable checkpoint command
- Phase 1 tests (test_auth.py, test_chapters.py, etc.) must not be touched
- T010 is the only task modifying existing Phase 1 files (main.py) before routers exist — keep changes minimal and additive
- T022 and T032 modify main.py — do sequentially to avoid conflicts
- `require_pro_tier` in `dependencies.py` is the single enforcement point — never duplicate inline

---

## T044 Regression Results (2026-03-24)

All 84 tests pass: 64 Phase 1 + 20 Phase 2.
- Phase 1: test_auth(7), test_chapters(8), test_navigation(8), test_quizzes(10), test_progress(12), test_search(8), test_access(9) — ALL PASS
- Phase 2: test_adaptive_path(8), test_llm_assessment(8), test_cost_tracking(4) — ALL PASS
