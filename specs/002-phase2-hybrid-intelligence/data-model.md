# Data Model: Phase 2 — Hybrid Intelligence

**Branch**: `002-phase2-hybrid-intelligence` | **Date**: 2026-03-24

---

## Existing Phase 1 Tables (unchanged)

| Table | Model | Key Fields Used by Phase 2 |
|-------|-------|---------------------------|
| `user` | `User` | `id`, `tier` ("free"/"premium"/"pro") |
| `chapter` | `Chapter` | `id`, `title`, `order_num`, `tags`, `estimated_minutes` |
| `quiz` | `Quiz` | `id`, `chapter_id` |
| `quizattempt` | `QuizAttempt` | `id`, `quiz_id`, `user_id`, `score`, `submitted_at` |
| `userprogress` | `UserProgress` | `id`, `user_id`, `chapter_id`, `is_completed`, `completed_at` |
| `studysession` | `StudySession` | `id`, `user_id`, `chapter_id`, `duration_minutes`, `date` |

---

## New Phase 2 Tables

### `learningpath`

Stores AI-generated personalized learning paths for pro users.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INTEGER | PK, autoincrement | |
| `user_id` | INTEGER | FK → user.id, indexed | Owner of this path |
| `generated_at` | DATETIME | default utcnow | When the LLM call was made |
| `quiz_scores_json` | TEXT | not null | JSON: `{chapter_id: score, ...}` — snapshot at generation time |
| `completed_chapters_json` | TEXT | not null | JSON: `[chapter_id, ...]` — snapshot at generation time |
| `weak_areas_json` | TEXT | not null | JSON: `[chapter_id, ...]` — chapters with score < 70 |
| `recommended_path_json` | TEXT | not null | JSON: ordered list of path steps (see schema below) |
| `reasoning` | TEXT | not null | LLM's overall assessment (2 sentences) |
| `estimated_completion_days` | INTEGER | not null | LLM estimate |
| `key_focus_areas_json` | TEXT | not null | JSON: `["area1", "area2"]` |
| `encouragement` | TEXT | not null | LLM motivational message |
| `tokens_used` | INTEGER | not null | Total tokens consumed |
| `cost_usd` | FLOAT | not null | Calculated cost |
| `model_used` | TEXT | default "claude-sonnet-4-20250514" | |
| `is_active` | BOOLEAN | default True | Soft delete / deactivate |

**`recommended_path_json` item schema:**
```json
{
  "step": 1,
  "action": "review|learn|practice|skip",
  "chapter_id": 3,
  "chapter_title": "Pydantic for Data Validation",
  "reason": "Your score was 55% — needs review before moving forward",
  "estimated_minutes": 45,
  "priority": "high|medium|low"
}
```

**Relationships**: `user_id` → `user.id`

---

### `openquestion`

Open-ended questions for pro-tier AI-graded assessments. One question bank per chapter.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INTEGER | PK, autoincrement | |
| `chapter_id` | INTEGER | FK → chapter.id, indexed | Which chapter this question belongs to |
| `question_text` | TEXT | not null | The question shown to students |
| `expected_concepts` | TEXT | not null | JSON: `["concept1", ...]` — hidden from students |
| `rubric` | TEXT | not null | JSON: `{criterion: {points: N, description: "..."}}` — hidden from students |
| `max_points` | INTEGER | default 10 | Maximum score |
| `difficulty` | TEXT | not null | "beginner" / "intermediate" / "advanced" |

**Relationships**: `chapter_id` → `chapter.id`

---

### `llmassessmentattempt`

Stores each AI-graded written answer submission from a pro user.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INTEGER | PK, autoincrement | |
| `user_id` | INTEGER | FK → user.id, indexed | Who submitted |
| `question_id` | INTEGER | FK → openquestion.id, indexed | Which question |
| `submitted_at` | DATETIME | default utcnow | |
| `student_answer` | TEXT | not null | The raw submitted text (50–2000 chars) |
| `score` | FLOAT | not null | 0.0–10.0 (decimals allowed) |
| `max_score` | FLOAT | default 10.0 | Always 10 |
| `percentage` | FLOAT | not null | score / max_score × 100 |
| `passed` | BOOLEAN | not null | percentage >= 70 |
| `strengths` | TEXT | not null | JSON: `["..."]` — what student did well |
| `improvements` | TEXT | not null | JSON: `["..."]` — what needs work |
| `missing_concepts` | TEXT | not null | JSON: `["concept1", ...]` |
| `detailed_feedback` | TEXT | not null | Full paragraph (≤150 words) |
| `model_answer_hint` | TEXT | not null | Partial hint (not full answer) |
| `tokens_used` | INTEGER | not null | |
| `cost_usd` | FLOAT | not null | |
| `model_used` | TEXT | default "claude-sonnet-4-20250514" | |

**Relationships**: `user_id` → `user.id`, `question_id` → `openquestion.id`

---

### `llmcostlog`

Append-only log of every LLM API call. Used for monthly limit enforcement and cost reporting.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INTEGER | PK, autoincrement | |
| `user_id` | INTEGER | FK → user.id, indexed | Who triggered the call |
| `feature` | TEXT | not null | "adaptive_path" or "llm_assessment" |
| `called_at` | DATETIME | default utcnow, indexed | When the call was made |
| `input_tokens` | INTEGER | not null | |
| `output_tokens` | INTEGER | not null | |
| `total_tokens` | INTEGER | not null | input + output |
| `cost_usd` | FLOAT | not null | Calculated cost |
| `model` | TEXT | default "claude-sonnet-4-20250514" | |

**Relationships**: `user_id` → `user.id`

---

## Data Flow Diagrams

### Adaptive Path Generation Flow

```
Request: POST /hybrid/learning-path/generate
         (user_id from JWT)
         ↓
[1] require_pro_tier(user) → 403 if tier != "pro"
         ↓
[2] check_cost_limit(user_id, db) → 429 if monthly_cost >= $5.00
         ↓
[3] Query Phase 1 tables:
    - QuizAttempt + Quiz → quiz_scores: Dict[chapter_id, float]
    - UserProgress → completed_chapters: List[int]
    - StudySession → time_per_chapter: Dict[chapter_id, int]
    - Chapter → all_chapters list + course structure
         ↓
[4] Build prompt from ADAPTIVE_PATH_PROMPT template
         ↓
[5] anthropic.Anthropic().messages.create(...)
         ↓
[6] Parse JSON response → path_data
         ↓
[7] INSERT LLMCostLog (tokens, cost)
         ↓
[8] INSERT LearningPath (all fields)
         ↓
[9] Return LearningPath response
```

### LLM Assessment Grading Flow

```
Request: POST /hybrid/assessments/{question_id}/submit
         (user_id from JWT, answer in body)
         ↓
[1] require_pro_tier(user) → 403 if tier != "pro"
         ↓
[2] Validate answer length (50–2000 chars) → 422 if invalid
         ↓
[3] check_cost_limit(user_id, db) → 429 if monthly_cost >= $5.00
         ↓
[4] db.get(OpenQuestion, question_id) → 404 if not found
         ↓
[5] Build prompt from LLM_ASSESSMENT_PROMPT template
         ↓
[6] anthropic.Anthropic().messages.create(...)
         ↓
[7] Parse JSON response → result
         ↓
[8] INSERT LLMCostLog (tokens, cost)
         ↓
[9] INSERT LLMAssessmentAttempt (all fields)
         ↓
[10] Return attempt response (rubric EXCLUDED)
```

---

## Validation Rules

| Entity | Field | Rule |
|--------|-------|------|
| LLMAssessmentAttempt | student_answer | len 50–2000 chars (Pydantic validator) |
| LLMAssessmentAttempt | score | 0.0 ≤ score ≤ 10.0 |
| LLMAssessmentAttempt | percentage | score / 10 * 100 |
| LLMAssessmentAttempt | passed | percentage >= 70 |
| LLMCostLog | cost_usd | (input_tokens × 0.000003) + (output_tokens × 0.000015) |
| LearningPath | is_active | defaults True; set False on DELETE endpoint |

---

## State Transitions

### LearningPath.is_active

```
[generated] → is_active=True (default)
    ↓
[DELETE /hybrid/learning-path/{id}] → is_active=False
```

Only `is_active=True` paths are returned by `GET /hybrid/learning-path/current`. History returns all paths regardless of active status.
