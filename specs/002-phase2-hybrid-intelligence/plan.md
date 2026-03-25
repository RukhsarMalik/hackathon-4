# Implementation Plan: Phase 2 — Hybrid Intelligence

**Branch**: `002-phase2-hybrid-intelligence` | **Date**: 2026-03-24 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-phase2-hybrid-intelligence/spec.md`

---

## Summary

Add exactly 2 LLM-powered premium features (Adaptive Learning Path + LLM-Graded Assessments) to the existing Phase 1 FastAPI backend. Both features are pro-tier only, user-initiated, isolated under `/hybrid/*` routes, and backed by a per-user monthly cost tracking and limiting system. Phase 1 deterministic APIs remain fully intact.

---

## Technical Context

**Language/Version**: Python 3.12 (matches Phase 1)
**Primary Dependencies**:
- Phase 1: FastAPI 0.115+, SQLModel 0.0.21+, uvicorn 0.30+, python-jose, passlib, pydantic-settings
- Phase 2 NEW: `anthropic>=0.49` (Anthropic Python SDK)

**Storage**: SQLite (dev) / PostgreSQL-compatible — 4 new tables added via SQLModel; no migration needed for SQLite (additive only)
**Testing**: pytest 8+ with `unittest.mock.patch` for Anthropic SDK mocking; httpx for async integration tests
**Target Platform**: Linux server (same as Phase 1); Docker via existing docker-compose.yml
**Project Type**: Web application backend (FastAPI)
**Performance Goals**: Pro features are low-frequency (~1–5 requests/user/day); no concurrency optimization needed for hackathon scope
**Constraints**: Must not modify or break any Phase 1 route, service, or model; all LLM calls synchronous; Anthropic API key from env only
**Scale/Scope**: ~100 pro users; $5/user/month cap; ~200–300 LLM calls/user/month max

---

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Zero-Backend-LLM Default | PASS — Phase 2 specific | Phase 1 endpoints have zero LLM calls. Phase 2 hybrid routes are a deliberate, constitution-sanctioned escalation under Principle II. |
| II. Hybrid Intelligence is Premium-Only | PASS | Both features: pro tier only, user-initiated, isolated, cost-tracked. Max 2 hybrid features (Adaptive Path + LLM Assessment). Phase 1 APIs remain functional. |
| III. Dual Frontend Architecture | PASS — not Phase 2 scope | Backend API serves both ChatGPT App and future Web App; no frontend changes in this phase. 2 new SKILL.md files extend the ChatGPT App skill layer. |
| IV. Six Required Features | PASS | Phase 2 adds on top of the 6 required features; does not replace any of them. |
| V. Agent Skills as First-Class Artifacts | PASS | 2 new SKILL.md files: `adaptive-path-explainer` and `llm-assessment-guide`. |
| VI. Phased Delivery | PASS | Phase 1 complete before Phase 2. Phase 2 hybrid additions are additive only. |

**Constitution Check Result**: ALL GATES PASS. No violations.

**Post-design re-check (Phase 1 design)**: Confirmed — hybrid models are in a separate `models/hybrid/` namespace; hybrid routers registered with `/hybrid` prefix; `require_pro_tier` dependency applied to all hybrid endpoints; no Phase 1 file is modified beyond `main.py` (router registration + seed addition) and `config.py` (new env vars) and `.env.example`.

---

## Project Structure

### Documentation (this feature)

```text
specs/002-phase2-hybrid-intelligence/
├── plan.md              # This file
├── research.md          # Phase 0 output — all decisions resolved
├── data-model.md        # Phase 1 output — 4 new tables + data flows
├── quickstart.md        # Phase 1 output — dev setup and test commands
├── contracts/
│   └── openapi.yaml     # Phase 1 output — all Phase 2 endpoints
└── tasks.md             # Phase 2 output (/sp.tasks command — NOT created here)
```

### Source Code (Phase 2 additions to existing repo)

```text
course-companion-fte/
├── app/
│   ├── main.py                         # MODIFY: add hybrid router imports + seeding
│   ├── config.py                       # MODIFY: add ANTHROPIC_API_KEY, HYBRID_* vars
│   ├── dependencies.py                 # NEW: require_pro_tier dependency
│   ├── models/
│   │   ├── (Phase 1 models unchanged)
│   │   └── hybrid/
│   │       ├── __init__.py             # NEW
│   │       ├── learning_path.py        # NEW: LearningPath table model
│   │       ├── llm_assessment.py       # NEW: OpenQuestion + LLMAssessmentAttempt
│   │       └── cost_log.py             # NEW: LLMCostLog table model
│   ├── routers/
│   │   ├── (Phase 1 routers unchanged)
│   │   └── hybrid/
│   │       ├── __init__.py             # NEW
│   │       ├── adaptive_path.py        # NEW: 4 endpoints (/generate, /current, /history, /{id})
│   │       └── llm_assessment.py       # NEW: 4 endpoints (/questions, /submit, /attempts, /detail)
│   ├── services/
│   │   ├── (Phase 1 services unchanged)
│   │   └── hybrid/
│   │       ├── __init__.py             # NEW
│   │       ├── adaptive_path_service.py    # NEW: generate_adaptive_path()
│   │       ├── llm_assessment_service.py   # NEW: grade_assessment()
│   │       └── llm_cost_tracker.py         # NEW: log_cost(), check_cost_limit()
│   └── skills/
│       ├── (Phase 1 skills unchanged)
│       ├── adaptive-path-explainer/
│       │   └── SKILL.md               # NEW
│       └── llm-assessment-guide/
│           └── SKILL.md               # NEW
├── seed_data/
│   ├── chapters.json                  # Unchanged
│   ├── quizzes.json                   # Unchanged
│   └── open_questions.json            # NEW: 18 questions (3 per chapter)
├── tests/
│   ├── (Phase 1 tests unchanged)
│   ├── test_adaptive_path.py          # NEW: 6 tests
│   ├── test_llm_assessment.py         # NEW: 6 tests
│   └── test_cost_tracking.py          # NEW: 3 tests
├── docs/
│   └── phase2_cost_analysis.md        # NEW: Hackathon deliverable
├── .env.example                       # MODIFY: add Phase 2 env vars
└── pyproject.toml                     # MODIFY: add anthropic dependency
```

**Structure Decision**: Option 1 (single project). Phase 2 is a purely additive extension to the existing single-project layout. All new code is namespaced under `hybrid/` sub-packages to maintain clear Phase 1 / Phase 2 isolation.

---

## Complexity Tracking

No constitution violations requiring justification. All additions are strictly additive.

---

## Architecture

### Layered Dependency Graph

```
HTTP Request
    ↓
FastAPI Router (app/routers/hybrid/*.py)
    ↓
require_pro_tier (app/dependencies.py)
    ↓ [403 if not pro]
Hybrid Service (app/services/hybrid/*.py)
    ├── check_cost_limit() → LLMCostLog table → [429 if over limit]
    ├── Query Phase 1 tables (User, Chapter, Quiz, QuizAttempt, UserProgress, StudySession)
    ├── Call Anthropic SDK (claude-sonnet-4-20250514)
    ├── Parse JSON response
    ├── log_cost() → INSERT LLMCostLog
    └── INSERT LearningPath or LLMAssessmentAttempt
    ↓
JSON Response (uniform: {"success": true, "data": {...}})
```

### Phase 1 ↔ Phase 2 Isolation Contract

```
Phase 1 (Zero-Backend-LLM)              Phase 2 (Hybrid - Pro Only)
━━━━━━━━━━━━━━━━━━━━━━━━━━━             ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GET  /chapters/*                        POST /hybrid/learning-path/generate → Claude Sonnet
GET  /navigation/*                      GET  /hybrid/learning-path/current
POST /quizzes/*/submit                  GET  /hybrid/learning-path/history
GET  /search/*                          DELETE /hybrid/learning-path/{id}
PUT  /progress/*                        GET  /hybrid/assessments/{id}/questions
GET  /access/*                          POST /hybrid/assessments/{id}/submit → Claude Sonnet
POST /auth/*                            GET  /hybrid/assessments/attempts/my
POST /chat (proxy only)                 GET  /hybrid/assessments/attempts/{id}
                                        GET  /hybrid/my-usage
                                        GET  /admin/costs/summary
                                        GET  /admin/costs/user/{id}

Zero LLM calls ✅                        All hybrid routes:
Deterministic ✅                         ✓ require tier="pro"
Cheap ✅                                 ✓ check monthly cost limit (pre-LLM)
                                         ✓ log every LLM call
                                         ✓ user-initiated only
```

---

## Key Design Decisions

### Decision: `app/dependencies.py` as Centralized Authorization

`require_pro_tier` is a single FastAPI `Depends()` used by every hybrid endpoint. It imports `get_current_user` from `app/routers/auth.py`. This makes adding new hybrid endpoints safe — you can't "forget" the pro gate because it's applied at router level.

### Decision: Hybrid Models in `models/hybrid/` Namespace

Four new SQLModel table classes live in `app/models/hybrid/`. They are imported in `main.py` before `create_db_and_tables()` so they are auto-registered in `SQLModel.metadata`. No migration framework needed for dev (SQLite additive).

### Decision: Sync Anthropic SDK in Async FastAPI Routes

Synchronous `anthropic.Anthropic().messages.create()` is called directly in service functions. FastAPI route handlers call these synchronously. Acceptable for pro-only, user-initiated low-frequency calls. Production would benefit from `AsyncAnthropic` + thread pool.

### Decision: Pre-Call Cost Limit Check

`check_cost_limit()` queries `SUM(cost_usd)` for the current calendar month BEFORE making any LLM API call. This ensures SC-010: a limit-exceeded user sees 429 without any tokens being consumed.

### Decision: JSON Parsing with Fallback

```python
try:
    result = json.loads(response_text)
except json.JSONDecodeError:
    match = re.search(r'\{.*\}', response_text, re.DOTALL)
    if match:
        result = json.loads(match.group())
    else:
        raise HTTPException(502, "AI service returned unparseable response")
```

### Decision: OpenQuestion Rubric Hidden from Students

`GET /hybrid/assessments/{chapter_id}/questions` returns an `OpenQuestionPublic` schema that excludes `expected_concepts` and `rubric`. The grading service reads these fields from DB internally but never exposes them in any response.

---

## Implementation Sequence

The following order minimizes risk and enables incremental testing:

```
Phase A: Foundation (no LLM yet)
  1. pyproject.toml — add anthropic
  2. .env.example — add Phase 2 vars
  3. config.py — add new Settings fields
  4. app/models/hybrid/ — 4 new SQLModel classes
  5. app/dependencies.py — require_pro_tier
  6. app/main.py — import hybrid models + dependency
  7. seed_data/open_questions.json — 18 questions
  8. app/main.py lifespan — seed open_questions

Phase B: Cost Tracking (foundation for both features)
  9. app/services/hybrid/llm_cost_tracker.py — log_cost() + check_cost_limit()
  10. app/routers/hybrid/llm_assessment.py — admin cost + /my-usage endpoints (read-only, no LLM)
  11. app/main.py — register admin router
  12. tests/test_cost_tracking.py

Phase C: Adaptive Learning Path
  13. app/services/hybrid/adaptive_path_service.py — generate_adaptive_path()
  14. app/routers/hybrid/adaptive_path.py — 4 endpoints
  15. app/main.py — register adaptive_path router
  16. tests/test_adaptive_path.py

Phase D: LLM Assessment
  17. app/services/hybrid/llm_assessment_service.py — grade_assessment()
  18. app/routers/hybrid/llm_assessment.py — 4 assessment endpoints
  19. tests/test_llm_assessment.py

Phase E: Skills and Docs
  20. app/skills/adaptive-path-explainer/SKILL.md
  21. app/skills/llm-assessment-guide/SKILL.md
  22. docs/phase2_cost_analysis.md

Phase F: Verification
  23. uv run pytest tests/ -v (all tests pass)
  24. Manual end-to-end test with real Anthropic API key
  25. Verify Phase 1 regression: pytest Phase 1 tests only
```

---

## Error Taxonomy

| Code | Error | When |
|------|-------|------|
| 403 | `pro_required` | User tier is not "pro" |
| 404 | `path_not_found` | LearningPath ID does not exist |
| 404 | `question_not_found` | OpenQuestion ID does not exist |
| 404 | `attempt_not_found` | LLMAssessmentAttempt ID does not exist |
| 404 | `no_active_path` | GET /current when no active paths exist |
| 422 | Pydantic validation | Answer length out of 50–2000 range |
| 429 | `monthly_limit_exceeded` | User's monthly LLM cost ≥ $5.00 |
| 500 | `internal_error` | Unexpected server error |
| 502 | `ai_parse_error` | Anthropic returned non-JSON response |
| 503 | `ai_unavailable` | Anthropic API connection error |

---

## Non-Functional Requirements

| NFR | Target | How Verified |
|-----|--------|--------------|
| Phase 1 non-regression | 100% Phase 1 tests pass | `pytest tests/test_*.py` excluding Phase 2 |
| Pro gate | 100% reject non-pro on all hybrid endpoints | `test_adaptive_path.py::test_blocked_for_free_user` etc. |
| Cost logging | Every LLM call → 1 LLMCostLog entry | `test_cost_tracking.py::test_cost_log_created` |
| Pre-call limit check | No LLM call if limit exceeded | `test_adaptive_path.py::test_monthly_limit` |
| No LLM in Phase 1 routes | Zero `anthropic` imports outside `hybrid/` | Code review |
| Secrets not hardcoded | `ANTHROPIC_API_KEY` from env only | Code review + grep |

---

## Risk Analysis

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Anthropic returns non-JSON | Low | Medium | JSON parse fallback + 502 response |
| Monthly cost limit race condition | Very Low | Low | Acceptable for hackathon; note in docs |
| Phase 1 regression from `main.py` changes | Low | High | Minimal changes to `main.py`; Phase 1 imports untouched |
| SQLite table name collision (`openquestion` class vs DB) | Low | High | SQLModel auto-derives table name as lowercase; verify with test |

---

## Artifacts Generated (Phase 0 + Phase 1)

| Artifact | Path | Status |
|----------|------|--------|
| Research | `specs/002-phase2-hybrid-intelligence/research.md` | Done |
| Data Model | `specs/002-phase2-hybrid-intelligence/data-model.md` | Done |
| API Contracts | `specs/002-phase2-hybrid-intelligence/contracts/openapi.yaml` | Done |
| Quickstart | `specs/002-phase2-hybrid-intelligence/quickstart.md` | Done |
| Tasks | `specs/002-phase2-hybrid-intelligence/tasks.md` | Pending — run `/sp.tasks` |
