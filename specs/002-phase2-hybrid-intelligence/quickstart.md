# Quickstart: Phase 2 — Hybrid Intelligence

**Branch**: `002-phase2-hybrid-intelligence` | **Date**: 2026-03-24

---

## Prerequisites

- Phase 1 complete and all Phase 1 tests passing
- Python 3.12+ and `uv` package manager
- Anthropic API key (`sk-ant-...`)

---

## 1. Install New Dependency

```bash
cd course-companion-fte
uv add anthropic
```

This adds `anthropic>=0.49` to `pyproject.toml`.

---

## 2. Add Environment Variables

```bash
# Append to .env (or copy from .env.example)
echo "ANTHROPIC_API_KEY=sk-ant-your-key-here" >> .env
echo "HYBRID_MONTHLY_LIMIT_USD=5.0" >> .env
echo "HYBRID_FEATURES_ENABLED=true" >> .env
echo "LLM_MODEL=claude-sonnet-4-20250514" >> .env
echo "LLM_MAX_TOKENS_PATH=1500" >> .env
echo "LLM_MAX_TOKENS_ASSESSMENT=800" >> .env
```

---

## 3. Run the App (Dev)

```bash
# Development server (auto-reload)
uv run uvicorn app.main:app --reload

# Verify Phase 1 still works
curl http://localhost:8000/health
# Expected: {"status": "healthy", ...}

# Verify hybrid routes are registered
curl http://localhost:8000/docs
# Open in browser → see new "Hybrid" tags
```

---

## 4. Create a Pro User for Testing

```bash
# Register a pro user
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "pro@test.com", "password": "test123", "full_name": "Pro User"}'

# Manually set tier to "pro" in the database
# Option 1: SQLite CLI
sqlite3 course_companion.db "UPDATE user SET tier='pro' WHERE email='pro@test.com';"

# Option 2: Python one-liner
python3 -c "
from app.database import get_engine
from sqlmodel import Session, select
from app.models.user import User
engine = get_engine()
with Session(engine) as s:
    u = s.exec(select(User).where(User.email=='pro@test.com')).first()
    u.tier = 'pro'
    s.add(u)
    s.commit()
    print('Done')
"

# Login and capture token
TOKEN=$(curl -s -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "pro@test.com", "password": "test123"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['access_token'])")
echo "Token: $TOKEN"
```

---

## 5. Complete a Quiz (Required for Adaptive Path)

```bash
# Submit quiz for chapter 1
curl -X POST http://localhost:8000/quizzes/1/submit \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"answers": {"1": "C) Python 3.10", "2": "True", "3": "type hint", "4": "A) readability", "5": "False"}}'
```

---

## 6. Test Adaptive Learning Path

```bash
# Generate personalized learning path
curl -X POST http://localhost:8000/hybrid/learning-path/generate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"include_reasoning": true}'
# Expected: 200 with recommended_path, reasoning, cost_usd

# Get current path (no LLM call)
curl http://localhost:8000/hybrid/learning-path/current \
  -H "Authorization: Bearer $TOKEN"

# View history
curl http://localhost:8000/hybrid/learning-path/history \
  -H "Authorization: Bearer $TOKEN"
```

---

## 7. Test LLM Assessment

```bash
# Get open questions for chapter 1
curl http://localhost:8000/hybrid/assessments/1/questions \
  -H "Authorization: Bearer $TOKEN"
# Expected: list of questions WITHOUT rubric

# Submit written answer for question 1
curl -X POST http://localhost:8000/hybrid/assessments/1/submit \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"answer": "Python added type hints in version 3.5 via PEP 484 to improve code readability and enable better IDE support. Without type hints, it is harder to understand what types a function expects, leading to bugs. For example, def greet(name) is ambiguous, while def greet(name: str) -> str: makes the intent clear."}'
# Expected: 200 with score, strengths, improvements, feedback
```

---

## 8. Check Cost Tracking

```bash
# Your usage
curl http://localhost:8000/hybrid/my-usage \
  -H "Authorization: Bearer $TOKEN"

# Admin summary (no auth)
curl http://localhost:8000/admin/costs/summary
# Expected: breakdown by feature and user
```

---

## 9. Verify Pro Gate (Test Non-Pro Users)

```bash
# Register a free user
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "free@test.com", "password": "test123", "full_name": "Free User"}'

FREE_TOKEN=$(curl -s -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "free@test.com", "password": "test123"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['access_token'])")

# Try to access hybrid endpoint → expect 403
curl http://localhost:8000/hybrid/learning-path/current \
  -H "Authorization: Bearer $FREE_TOKEN"
# Expected: 403 {"error_code": "pro_required", ...}
```

---

## 10. Run Tests

```bash
# All tests (Phase 1 + Phase 2)
uv run pytest tests/ -v

# Phase 1 only (regression check)
uv run pytest tests/test_auth.py tests/test_chapters.py tests/test_quizzes.py tests/test_progress.py tests/test_search.py tests/test_access.py tests/test_navigation.py -v

# Phase 2 only
uv run pytest tests/test_adaptive_path.py tests/test_llm_assessment.py tests/test_cost_tracking.py -v
```

---

## 11. Docker Build (Full Stack)

```bash
docker-compose up --build
# App available at http://localhost:8000
# Docs at http://localhost:8000/docs
```

---

## File Locations for Phase 2 Code

| File | Purpose |
|------|---------|
| `app/dependencies.py` | `require_pro_tier` FastAPI dependency |
| `app/models/hybrid/learning_path.py` | LearningPath SQLModel |
| `app/models/hybrid/llm_assessment.py` | OpenQuestion + LLMAssessmentAttempt SQLModels |
| `app/models/hybrid/cost_log.py` | LLMCostLog SQLModel |
| `app/routers/hybrid/adaptive_path.py` | Adaptive path endpoints |
| `app/routers/hybrid/llm_assessment.py` | LLM assessment endpoints |
| `app/services/hybrid/adaptive_path_service.py` | Path generation service |
| `app/services/hybrid/llm_assessment_service.py` | Assessment grading service |
| `app/services/hybrid/llm_cost_tracker.py` | Cost logging + limit check |
| `app/skills/adaptive-path-explainer/SKILL.md` | Skill for ChatGPT App |
| `app/skills/llm-assessment-guide/SKILL.md` | Skill for ChatGPT App |
| `seed_data/open_questions.json` | 18 open questions (3 per chapter) |
| `tests/test_adaptive_path.py` | Adaptive path tests |
| `tests/test_llm_assessment.py` | Assessment tests |
| `tests/test_cost_tracking.py` | Cost tracking tests |
| `docs/phase2_cost_analysis.md` | Hackathon cost analysis deliverable |
