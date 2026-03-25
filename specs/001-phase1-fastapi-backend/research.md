# Research: Phase 1 — Course Companion FTE Deterministic Backend

**Branch**: `001-phase1-fastapi-backend` | **Date**: 2026-03-23

All decisions below are derived from the Hackathon IV spec document, constitution,
and established FastAPI/SQLModel best practices. No unknowns remain.

---

## 1. FastAPI + SQLModel Project Setup (Python 3.12, uv)

**Decision**: Use `uv` as the package manager with `pyproject.toml`. FastAPI 0.115+
with lifespan events for DB init and seeding.

**Rationale**: `uv` is significantly faster than pip and is the Hackathon-mandated
manager. FastAPI 0.115+ stabilized the `lifespan` context manager as the recommended
startup/shutdown hook (replaces deprecated `on_event`).

**Alternatives considered**:
- `poetry` — rejected (Hackathon mandate: uv only)
- `pip + requirements.txt` — rejected (same reason)

**Key pyproject.toml dependencies**:
```toml
[project]
requires-python = ">=3.12"
dependencies = [
    "fastapi>=0.115",
    "sqlmodel>=0.0.21",
    "uvicorn[standard]>=0.30",
    "python-jose[cryptography]>=3.3",
    "passlib[bcrypt]>=1.7",
    "pydantic-settings>=2.0",
    "python-multipart>=0.0.9",
]

[project.optional-dependencies]
dev = ["pytest>=8.0", "httpx>=0.27", "pytest-asyncio>=0.23"]
```

---

## 2. JWT Authentication Pattern

**Decision**: Stateless JWT HS256 with 24-hour expiry. `python-jose` for
encoding/decoding. `passlib[bcrypt]` for password hashing.

**Implementation pattern**:
```python
# config.py
SECRET_KEY: str = "change-me-in-production"
ALGORITHM: str = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
```

Token payload: `{"sub": str(user_id), "exp": datetime}`

**Rationale**: Stateless — no session store needed. Works with ChatGPT App's
ability to pass Bearer tokens in API calls.

**Alternatives considered**:
- OAuth2 with refresh tokens — rejected (over-engineered for Phase 1; no UI to
  handle refresh flows)
- API keys — rejected (JWT is more standard and expirable)

---

## 3. Deterministic Quiz Grading

**Decision**: Three grading strategies, selected by `question_type`:

| Type | Strategy |
|------|----------|
| `multiple_choice` | Exact string match: `submitted == correct_answer` |
| `true_false` | Case-insensitive: `submitted.lower() == correct_answer.lower()` |
| `fill_blank` | Case-insensitive match OR match against `accepted_synonyms` JSON list |

```python
def grade_answer(question: Question, submitted: str) -> bool:
    if question.question_type == "multiple_choice":
        return submitted.strip() == question.correct_answer.strip()
    elif question.question_type == "true_false":
        return submitted.strip().lower() == question.correct_answer.strip().lower()
    elif question.question_type == "fill_blank":
        normalized = submitted.strip().lower()
        if normalized == question.correct_answer.strip().lower():
            return True
        synonyms = json.loads(question.accepted_synonyms or "[]")
        return normalized in [s.lower() for s in synonyms]
    return False
```

**Rationale**: Pure deterministic logic. No LLM. Handles common answer variations
via accepted synonyms stored in DB at seed time.

---

## 4. Streak Calculation Algorithm

**Decision**: Query all StudySession dates for a user. Sort descending. Walk
backwards counting consecutive days starting from today or yesterday.

```python
def calculate_streak(sessions: list[StudySession]) -> int:
    if not sessions:
        return 0
    session_dates = sorted({s.date for s in sessions}, reverse=True)
    today = date.today()
    yesterday = today - timedelta(days=1)

    # Streak must include today or yesterday to be "active"
    if session_dates[0] < yesterday:
        return 0

    streak = 0
    expected = session_dates[0]
    for d in session_dates:
        if d == expected:
            streak += 1
            expected = expected - timedelta(days=1)
        elif d < expected:
            break
    return streak
```

**Rationale**: Forgiving definition (yesterday counts) to avoid breaking streaks
for late-night learners. Pure Python date arithmetic — zero dependencies.

---

## 5. Keyword Search Implementation

**Decision**: Case-insensitive substring search across `title`, `description`,
`content_markdown`, and `tags` fields. Relevance score = count of keyword
occurrences in those fields combined.

```python
def search_chapters(query: str, chapters: list[Chapter]) -> list[SearchResult]:
    q = query.lower()
    results = []
    for ch in chapters:
        haystack = f"{ch.title} {ch.description} {ch.content_markdown} {ch.tags}".lower()
        count = haystack.count(q)
        if count > 0:
            # Find first occurrence for excerpt
            idx = ch.content_markdown.lower().find(q)
            start = max(0, idx - 50)
            excerpt = ch.content_markdown[start:start+200]
            results.append(SearchResult(
                chapter_id=ch.id,
                chapter_title=ch.title,
                matched_excerpt=excerpt,
                relevance_score=count
            ))
    return sorted(results, key=lambda x: x.relevance_score, reverse=True)
```

**Rationale**: Zero external libraries. Fast for 6 chapters. No LLM, no vector DB.

---

## 6. Related Chapters Algorithm

**Decision**: Tokenize chapter `tags` (comma-separated). For any chapter, count
shared tokens with other chapters. Return top 3 by shared count.

```python
def find_related(chapter: Chapter, all_chapters: list[Chapter]) -> list[Chapter]:
    current_tags = {t.strip().lower() for t in chapter.tags.split(",")}
    scored = []
    for ch in all_chapters:
        if ch.id == chapter.id:
            continue
        other_tags = {t.strip().lower() for t in ch.tags.split(",")}
        overlap = len(current_tags & other_tags)
        if overlap > 0:
            scored.append((ch, overlap))
    scored.sort(key=lambda x: x[1], reverse=True)
    return [ch for ch, _ in scored[:3]]
```

**Rationale**: Tag-based similarity. Pure Python sets. No LLM.

---

## 7. Freemium Access Control

**Decision**: Tier-to-chapter mapping defined as a service constant:
```python
TIER_ACCESS = {
    "free":    {"max_chapter_order": 3, "hybrid_enabled": False},
    "premium": {"max_chapter_order": 999, "hybrid_enabled": False},
    "pro":     {"max_chapter_order": 999, "hybrid_enabled": True},
}
```

`access_service.check_access(user, resource_type, resource_id)` resolves the
resource (chapter or quiz) and compares against tier limits.

**Rationale**: Simple, auditable, zero LLM. Adding new tiers requires only
updating the constant.

---

## 8. Seed Data Structure

**chapters.json** (6 entries):
```json
[{
  "title": "Introduction to Modern Python",
  "description": "...",
  "content_markdown": "## Introduction\n...",
  "order_num": 1,
  "is_free": true,
  "estimated_minutes": 15,
  "tags": "python,introduction,modern,features,overview"
}]
```

**quizzes.json** (6 quiz objects, each with 5 questions):
```json
[{
  "chapter_order_num": 1,
  "title": "Chapter 1 Quiz",
  "pass_threshold": 70.0,
  "questions": [{
    "question_text": "...",
    "question_type": "multiple_choice",
    "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
    "correct_answer": "A) ...",
    "accepted_synonyms": null,
    "explanation": "Pre-written explanation without LLM.",
    "points": 1
  }]
}]
```

---

## 9. Docker Setup

**Decision**: Two services in docker-compose:
1. `app` — python:3.12-slim + uv + uvicorn on port 8000
2. `db` — postgres:16-alpine on port 5432 (optional for local dev; SQLite used by default)

Environment variable `DATABASE_URL` controls which DB is used:
- Dev default: `sqlite:///./course_companion.db`
- Production: `postgresql+psycopg2://user:pass@db/course_companion`

**Health check**: `GET /health` returns `{"status": "ok", "version": "1.0.0"}`

---

## 10. ChatGPT App Manifest

**Decision**: Full OpenAPI 3.0 spec in `chatgpt_app/openapi_manifest.yaml` covering
all 7 router groups (auth, chapters, navigation, search, quizzes, progress, access).

The manifest will be submitted to ChatGPT's App builder as the Action schema,
enabling the ChatGPT App to call backend endpoints directly during student conversations.
