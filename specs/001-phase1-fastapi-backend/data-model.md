# Data Model: Phase 1 — Course Companion FTE Deterministic Backend

**Branch**: `001-phase1-fastapi-backend` | **Date**: 2026-03-23

---

## Entity Relationship Overview

```
User ──< UserProgress >── Chapter
User ──< StudySession
User ──< QuizAttempt >── Quiz >── Question
Quiz >── Chapter
```

---

## 1. User

**Table**: `user`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | INTEGER | PK, auto-increment | |
| email | VARCHAR | UNIQUE, NOT NULL, indexed | Login identifier |
| hashed_password | VARCHAR | NOT NULL | bcrypt hash |
| full_name | VARCHAR | NOT NULL | Display name |
| tier | VARCHAR | NOT NULL, default="free" | `free`\|`premium`\|`pro` |
| created_at | DATETIME | NOT NULL, default=utcnow | |
| is_active | BOOLEAN | NOT NULL, default=True | Soft-disable without delete |

**Validation rules**:
- `email` must be valid email format (Pydantic EmailStr)
- `tier` must be one of: `free`, `premium`, `pro`
- `full_name` min length 1

**State transitions**: `tier` can be promoted free→premium→pro (upgrade);
`is_active` can be set False (deactivation).

---

## 2. Chapter

**Table**: `chapter`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | INTEGER | PK, auto-increment | |
| title | VARCHAR | NOT NULL | Chapter display name |
| description | VARCHAR | NOT NULL | Short summary (shown in listings) |
| content_markdown | TEXT | NOT NULL | Full chapter body in Markdown |
| order_num | INTEGER | UNIQUE, NOT NULL | 1-based; determines sequence |
| is_free | BOOLEAN | NOT NULL, default=False | Free tier access flag |
| estimated_minutes | INTEGER | NOT NULL | Estimated reading time |
| tags | TEXT | NOT NULL | Comma-separated keyword tags |
| created_at | DATETIME | NOT NULL, default=utcnow | |

**Seed data** (6 chapters — Modern Python with Typing):

| order_num | title | is_free |
|-----------|-------|---------|
| 1 | Introduction to Modern Python | True |
| 2 | Type Hints & Annotations | True |
| 3 | Pydantic for Data Validation | True |
| 4 | Advanced Type Patterns | False |
| 5 | Generics & Protocols | False |
| 6 | Python Typing Best Practices | False |

**Validation rules**:
- `order_num` must be unique and positive
- `estimated_minutes` must be positive

---

## 3. Quiz

**Table**: `quiz`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | INTEGER | PK, auto-increment | |
| chapter_id | INTEGER | FK→chapter.id, NOT NULL | One quiz per chapter |
| title | VARCHAR | NOT NULL | e.g. "Chapter 1 Quiz" |
| pass_threshold | FLOAT | NOT NULL, default=70.0 | Score % required to pass |

**Constraint**: One quiz per chapter (enforced at seed time; unique FK at application layer).

---

## 4. Question

**Table**: `question`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | INTEGER | PK, auto-increment | |
| quiz_id | INTEGER | FK→quiz.id, NOT NULL | |
| question_text | TEXT | NOT NULL | The question string |
| question_type | VARCHAR | NOT NULL | `multiple_choice`\|`true_false`\|`fill_blank` |
| options | TEXT | NULL | JSON array string for MC options only |
| correct_answer | VARCHAR | NOT NULL | Exact correct answer string |
| accepted_synonyms | TEXT | NULL | JSON array string of synonyms (fill_blank only) |
| explanation | TEXT | NOT NULL | Pre-written explanation (NO LLM) |
| points | INTEGER | NOT NULL, default=1 | Score weight |

**Question type rules**:
- `multiple_choice`: `options` required; `correct_answer` must be one of the options
- `true_false`: `options` = `["True", "False"]`; `correct_answer` in {"True","False"}
- `fill_blank`: `options` null; `accepted_synonyms` may be populated

**Seed data**: 5 questions per chapter = 30 total. Mix: ≥1 of each type per chapter.

---

## 5. QuizAttempt

**Table**: `quizattempt`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | INTEGER | PK, auto-increment | Used as `attempt_id` |
| quiz_id | INTEGER | FK→quiz.id, NOT NULL | |
| user_id | INTEGER | FK→user.id, NOT NULL | |
| score | FLOAT | NOT NULL | Score percentage 0-100 |
| passed | BOOLEAN | NOT NULL | score >= quiz.pass_threshold |
| correct_count | INTEGER | NOT NULL | |
| total_questions | INTEGER | NOT NULL | |
| results_json | TEXT | NOT NULL | JSON: per-question {q_id, is_correct, correct_answer, explanation} |
| submitted_at | DATETIME | NOT NULL, default=utcnow | |

**Note**: `results_json` is a denormalized JSON blob for fast retrieval of past
attempts without joining 30 rows. No LLM content ever written here.

---

## 6. UserProgress

**Table**: `userprogress`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | INTEGER | PK, auto-increment | |
| user_id | INTEGER | FK→user.id, NOT NULL | |
| chapter_id | INTEGER | FK→chapter.id, NOT NULL | |
| is_completed | BOOLEAN | NOT NULL, default=False | |
| completed_at | DATETIME | NULL | Set when is_completed→True |
| time_spent_minutes | INTEGER | NOT NULL, default=0 | Cumulative |

**Unique constraint**: `(user_id, chapter_id)` — one progress record per
user-chapter pair. Upsert on PUT endpoint.

---

## 7. StudySession

**Table**: `studysession`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | INTEGER | PK, auto-increment | |
| user_id | INTEGER | FK→user.id, NOT NULL | |
| date | DATE | NOT NULL, default=today | Calendar date (not datetime) |
| duration_minutes | INTEGER | NOT NULL | Must be > 0 |
| chapter_id | INTEGER | NULL | Optional: which chapter was studied |

**Validation**: `duration_minutes` must be ≥ 1 (reject ≤ 0).

---

## Response Schemas (Pydantic)

### Standard Envelope
```python
class SuccessResponse(BaseModel):
    success: bool = True
    data: Any
    message: str | None = None

class ErrorResponse(BaseModel):
    success: bool = False
    error_code: str        # machine-readable: "upgrade_required", "not_found", etc.
    message: str           # human-readable
    data: None = None
```

### Chapter Response
```python
class ChapterListItem(BaseModel):
    id: int
    title: str
    description: str
    is_free: bool
    order_num: int
    estimated_minutes: int

class ChapterDetail(ChapterListItem):
    content_markdown: str
    tags: str
```

### Quiz Response (fetch — no answers)
```python
class QuestionPublic(BaseModel):
    id: int
    question_text: str
    question_type: str
    options: list[str] | None   # parsed from JSON string

class QuizPublic(BaseModel):
    id: int
    chapter_id: int
    title: str
    pass_threshold: float
    questions: list[QuestionPublic]
```

### Quiz Submit Response
```python
class QuestionResult(BaseModel):
    question_id: int
    is_correct: bool
    correct_answer: str
    explanation: str

class QuizResult(BaseModel):
    attempt_id: int
    score: float
    passed: bool
    correct_count: int
    total_questions: int
    results: list[QuestionResult]
```

### Progress Stats Response
```python
class ProgressStats(BaseModel):
    user_id: int
    completion_percentage: float
    chapters_completed: int
    total_accessible_chapters: int
    current_streak: int
    total_study_time_minutes: int
```

### Access Check Response
```python
class AccessCheck(BaseModel):
    allowed: bool
    reason: str | None         # "upgrade_required" if denied
    upgrade_message: str | None

class TierInfo(BaseModel):
    tier: str
    max_chapter_order: int
    hybrid_enabled: bool
    accessible_chapters: int
```
