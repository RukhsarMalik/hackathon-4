# Quickstart: Phase 1 — Course Companion FTE Backend

**Target**: Get the API running locally and verify all 6 features work end-to-end.

---

## Prerequisites

- Docker + docker-compose installed
- OR: Python 3.12 + `uv` installed (for local dev without Docker)
- `curl` or any REST client (Insomnia, Postman, HTTPie)

---

## Option A: Docker (Recommended)

```bash
# 1. Clone and enter project
cd course-companion-fte/

# 2. Copy env file
cp .env.example .env
# Edit .env if needed (defaults work for local dev)

# 3. Build and start
docker-compose up --build

# 4. Verify health
curl http://localhost:8000/health
# → {"status": "ok", "version": "1.0.0"}

# 5. View API docs
open http://localhost:8000/docs
```

---

## Option B: Local Dev (uv)

```bash
# 1. Install dependencies
uv sync

# 2. Copy env and set SQLite
cp .env.example .env
# DATABASE_URL=sqlite:///./course_companion.db (default)

# 3. Start server
uv run uvicorn app.main:app --reload --port 8000

# 4. Health check
curl http://localhost:8000/health
```

---

## Quick API Verification

### Step 1: Register a free user
```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"student@test.com","password":"test1234","full_name":"Test Student"}'
# → {"success":true,"data":{"id":1,"tier":"free","token":"..."}}

TOKEN="<token from response>"
```

### Step 2: List chapters (should show all 6)
```bash
curl http://localhost:8000/chapters/ \
  -H "Authorization: Bearer $TOKEN"
# → 6 chapters; is_free=true for first 3
```

### Step 3: Access free chapter (should succeed)
```bash
curl http://localhost:8000/chapters/1 \
  -H "Authorization: Bearer $TOKEN"
# → Full markdown content
```

### Step 4: Access premium chapter (should fail)
```bash
curl http://localhost:8000/chapters/4 \
  -H "Authorization: Bearer $TOKEN"
# → {"success":false,"error_code":"upgrade_required",...}
```

### Step 5: Search for a concept
```bash
curl "http://localhost:8000/search?q=type+hints" \
  -H "Authorization: Bearer $TOKEN"
# → Results with excerpts + relevance scores
```

### Step 6: Take a quiz
```bash
# Fetch quiz (no answers)
curl http://localhost:8000/quizzes/1 \
  -H "Authorization: Bearer $TOKEN"

# Submit answers
curl -X POST http://localhost:8000/quizzes/1/submit \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"answers":[{"question_id":1,"answer":"C) Python 3.10"},...]}'
# → score, passed, per-question results with explanations
```

### Step 7: Log a study session + check progress
```bash
# Log session
curl -X POST http://localhost:8000/progress/1/session \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"duration_minutes":30,"chapter_id":1}'

# Mark chapter 1 complete
curl -X PUT http://localhost:8000/progress/1/chapters/1 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"is_completed":true}'

# Check stats
curl http://localhost:8000/progress/1/stats \
  -H "Authorization: Bearer $TOKEN"
# → {"completion_percentage":33.3,"current_streak":1,"total_study_time_minutes":30}
```

### Step 8: Check access gate
```bash
curl http://localhost:8000/access/check/1/chapter/4 \
  -H "Authorization: Bearer $TOKEN"
# → {"allowed":false,"reason":"upgrade_required","upgrade_message":"..."}

curl http://localhost:8000/access/tier/1 \
  -H "Authorization: Bearer $TOKEN"
# → {"tier":"free","max_chapter_order":3,"hybrid_enabled":false,...}
```

---

## Run Tests

```bash
# With uv (local)
uv run pytest tests/ -v

# With Docker
docker-compose exec app uv run pytest tests/ -v
```

Expected: All tests green. Key test scenarios:
- `test_auth.py`: register, login, duplicate email, invalid token
- `test_chapters.py`: free chapter access, premium block (403), list all
- `test_navigation.py`: next/prev/related, boundary flags
- `test_search.py`: keyword match, no results, case-insensitive
- `test_quizzes.py`: grading (MC/TF/fill_blank), score calculation, past attempts
- `test_progress.py`: mark complete, session logging, streak calculation (5+ scenarios)

---

## Zero-LLM Audit

```bash
# Must return no matches
grep -r "openai\|anthropic\|claude\|llm\|gpt" app/
# Expected output: (empty)
```

---

## Seed Data Verification

```bash
curl http://localhost:8000/chapters/ \
  -H "Authorization: Bearer $TOKEN" | python3 -c "import json,sys; d=json.load(sys.stdin); print(f'{len(d[\"data\"][\"chapters\"])} chapters loaded')"
# → 6 chapters loaded
```

---

## Environment Variables (.env.example)

```env
# Database
DATABASE_URL=sqlite:///./course_companion.db

# JWT
SECRET_KEY=change-me-in-production-use-a-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# App
APP_ENV=development
```
