# Phase 0 Research: Hybrid Intelligence

**Branch**: `002-phase2-hybrid-intelligence` | **Date**: 2026-03-24

---

## Decision 1: Sync vs Async Anthropic SDK Calls

**Decision**: Use synchronous `anthropic.Anthropic()` client with standard (non-async) `.messages.create()`.

**Rationale**: Phase 1 services are all synchronous (no `async def` in service layer, only in FastAPI route handlers). Mixing sync services with async is straightforward in FastAPI — the route handler delegates to sync service functions via normal calls. The Anthropic Python SDK's sync client works correctly inside FastAPI's async route handlers as long as calls are not blocking the event loop in high-concurrency scenarios (acceptable for hackathon scope with pro-only, user-initiated requests).

**Alternatives considered**:
- `anthropic.AsyncAnthropic()` with `await client.messages.create()` — requires full async chain through service layer; overengineered for hackathon scope.
- Running sync calls in a thread pool via `asyncio.run_in_executor` — unnecessary complexity for low-frequency pro feature calls.

**Reference**: Anthropic docs confirm sync client usage in FastAPI is supported. For production, async would be preferred.

---

## Decision 2: LLM Response JSON Parsing Strategy

**Decision**: Use `json.loads()` with a try/except fallback, and extract the JSON from the LLM response if it contains extra text (e.g., wrap in a try-parse-then-regex-extract pattern).

**Rationale**: Claude Sonnet reliably returns clean JSON when the prompt explicitly says "Return ONLY valid JSON". However, a fallback is needed to prevent 500 errors on edge cases. Strategy:
1. Try `json.loads(response_text)` directly.
2. If it fails, use `re.search(r'\{.*\}', response_text, re.DOTALL)` to extract the JSON block.
3. If still fails, raise `HTTPException(502, "AI response parsing failed")`.

**Alternatives considered**:
- Pydantic validation of parsed JSON — added safety but doubles validation code; use for response serialization only.
- Structured outputs (Anthropic tool_use mode) — more reliable but adds latency and complexity; acceptable for V2.

---

## Decision 3: Hybrid DB Tables — Integration with Existing `create_db_and_tables()`

**Decision**: Import all hybrid SQLModel table classes in `app/main.py` before calling `create_db_and_tables()`, ensuring `SQLModel.metadata` includes them automatically.

**Rationale**: SQLModel uses a global metadata registry. Any `table=True` class that is imported before `create_all()` is registered. The cleanest Phase 2 approach is to import hybrid models in `main.py` (alongside Phase 1 model imports) so `create_db_and_tables()` creates Phase 1 + Phase 2 tables in one call. No migration needed for SQLite dev; adding tables to existing DB is non-destructive.

**Alternatives considered**:
- Separate `create_hybrid_tables()` function — adds complexity without benefit in SQLite dev context.
- Alembic migrations — correct for production PostgreSQL; overkill for hackathon SQLite scope.

---

## Decision 4: Test Strategy — Mocking Anthropic API

**Decision**: Use `unittest.mock.patch` to mock `anthropic.Anthropic` at the module level in test files. Return a mock `Message` object with `content[0].text` = valid JSON string and `usage.input_tokens` / `usage.output_tokens` set to integer values.

**Rationale**: Phase 1 uses `httpx.AsyncClient(app=app, base_url="http://test")` for integration tests. Phase 2 tests follow the same pattern but patch the Anthropic client to avoid real API calls. This approach:
- Tests the full request → service → DB → response pipeline.
- Zero cost (no real API calls in CI).
- Validates JSON parsing and DB persistence logic.

**Mock structure**:
```python
mock_message = MagicMock()
mock_message.content = [MagicMock(text=json.dumps({...valid response...}))]
mock_message.usage.input_tokens = 500
mock_message.usage.output_tokens = 200
```

**Alternatives considered**:
- `pytest-mock` plugin — fine alternative; `unittest.mock.patch` is zero-dependency and already available.
- `respx` for HTTP mocking — not needed since Anthropic SDK uses its own HTTP client, not httpx directly.

---

## Decision 5: Monthly Cost Limit Enforcement Timing

**Decision**: Check monthly limit BEFORE calling the Anthropic API, not after. The check reads a `SUM` of `LLMCostLog.cost_usd` for the current month.

**Rationale**: The spec requires SC-010 — "cost guard fires before LLM call". This is a business-critical requirement. Implementation:
```python
async def check_cost_limit(user_id: int, db: Session) -> None:
    month_start = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    result = db.exec(select(func.sum(LLMCostLog.cost_usd)).where(...)).one()
    monthly_cost = result or 0.0
    if monthly_cost >= MONTHLY_LIMIT_USD:
        raise HTTPException(429, {...})
```

**Alternatives considered**:
- Post-call deduction (charge then check) — rejected because it allows overage.
- Real-time balance tracking on User model — adds schema complexity; separate cost log is more auditable.

---

## Decision 6: Pro Tier Dependency — Location and Reuse

**Decision**: Create `app/dependencies.py` as a new file with `require_pro_tier(current_user: User = Depends(get_current_user)) -> User`. Import `get_current_user` from `app/routers/auth.py`.

**Rationale**: Phase 1 has `get_current_user` defined in `auth.py`. Creating a dedicated `dependencies.py` keeps auth logic in `auth.py` and authorization logic (tier checking) in `dependencies.py`. All hybrid routers import from `dependencies.py`.

**Alternatives considered**:
- Add `require_pro_tier` directly to `auth.py` — couples auth and authorization; less clean separation.
- Per-router inline tier check — code duplication, easy to miss on a new endpoint.

---

## Decision 7: Seed Open Questions Strategy

**Decision**: Load `seed_data/open_questions.json` in the startup lifespan hook alongside chapters and quizzes. Check `db.exec(select(OpenQuestion)).first()` before seeding to prevent duplicates.

**Rationale**: Consistent with Phase 1 seeding pattern. The 18 questions (3 per chapter × 6 chapters) fit in one JSON file and load in under a second.

**Alternatives considered**:
- Separate seed command / CLI — unnecessary for hackathon; startup seeding is simpler and already proven.
- Hardcoded seed data in Python — harder to review and edit than JSON.

---

## Decision 8: `get_user_quiz_scores` — Data Shape for Adaptive Path Prompt

**Decision**: Query `QuizAttempt` joined with `Quiz` joined with `Chapter`. Group by `chapter_id`, take the latest attempt per chapter. Return `Dict[int, float]` where key = `chapter_id`, value = `score` (0–100).

**Rationale**: `QuizAttempt.score` is already a 0–100 float (set by quiz_service). Latest attempt per chapter is most relevant for adaptive path. Using `max(QuizAttempt.submitted_at)` per chapter gives most recent.

**SQL pattern**:
```python
attempts = db.exec(
    select(QuizAttempt, Quiz.chapter_id)
    .join(Quiz, QuizAttempt.quiz_id == Quiz.id)
    .where(QuizAttempt.user_id == user_id)
    .order_by(QuizAttempt.submitted_at.desc())
).all()
# Deduplicate: keep first (most recent) per chapter_id
```

---

## Decision 9: LLM Model ID for Phase 2

**Decision**: Use `claude-sonnet-4-20250514` as the default, configurable via `LLM_MODEL` env var.

**Rationale**: This is the latest Sonnet as of spec creation. The constitution references `claude-sonnet-4-6 or latest Sonnet`. The env var allows easy swapping.

**Note**: Model ID `claude-sonnet-4-20250514` should be verified against Anthropic's current API; if not available, fall back to `claude-sonnet-4-6`.

---

## Decision 10: Admin Cost Endpoint Authentication

**Decision**: No authentication on `/admin/costs/*` for hackathon demo scope, as specified in Non-Goals. Add a code comment noting this should be secured in production.

**Rationale**: Spec FR-020 and Non-Goals explicitly state this. Hackathon evaluators need frictionless access to demonstrate cost tracking.
