# API Contracts: Next.js Frontend → FastAPI Backend

**Date**: 2026-03-24
**Backend base URL**: `NEXT_PUBLIC_API_URL` env var (e.g., `http://localhost:8000`)

All authenticated endpoints require: `Authorization: Bearer <token>`

---

## Auth

### POST /auth/register
**Request body**:
```json
{ "email": "user@example.com", "password": "secret123", "full_name": "Demo User" }
```
**Success 200**:
```json
{ "success": true, "data": { "id": 1, "email": "...", "full_name": "...", "tier": "free", "token": "eyJ..." }, "message": "Account created successfully" }
```
**Error 422**: Validation error (duplicate email, weak password)

---

### POST /auth/login
**Request body**:
```json
{ "email": "user@example.com", "password": "secret123" }
```
**Success 200**:
```json
{ "success": true, "data": { "id": 1, "email": "...", "full_name": "...", "tier": "free", "token": "eyJ..." }, "message": null }
```
**Error 401**: `{ "detail": "Invalid credentials" }`

---

## Chapters

### GET /chapters
**Auth**: Required
**Success 200**:
```json
{ "success": true, "data": { "chapters": [ { "id": 1, "title": "Type Hints", "order": 1, "difficulty": "beginner", "tier_required": "free", "estimated_minutes": 30 } ] } }
```

### GET /chapters/{chapter_id}
**Auth**: Required
**Success 200**:
```json
{ "success": true, "data": { "id": 1, "title": "...", "content": "# Markdown content...", "order": 1, "difficulty": "beginner", "tier_required": "free" } }
```
**Error 403**: `{ "detail": { "error_code": "access_denied", "tier_required": "premium" } }`
**Error 404**: Chapter not found

---

## Navigation

### GET /navigation/next/{chapter_id}
### GET /navigation/prev/{chapter_id}
**Auth**: Required
**Success 200**:
```json
{ "success": true, "data": { "chapter_id": 2, "chapter_title": "Optional Types" } }
```
**Data null** when at first/last chapter:
```json
{ "success": true, "data": { "chapter_id": null, "chapter_title": null } }
```

---

## Quizzes

### GET /quizzes/{chapter_id}
**Auth**: Required
**Success 200**:
```json
{
  "success": true,
  "data": {
    "questions": [
      { "id": 1, "chapter_id": 1, "question_text": "What is...", "question_type": "multiple_choice", "options": ["A", "B", "C", "D"], "points": 2 },
      { "id": 2, "chapter_id": 1, "question_text": "Fill in: ___", "question_type": "fill_blank", "options": [], "points": 3 }
    ]
  }
}
```
**Error 404**: No quiz for this chapter

### POST /quizzes/{chapter_id}/submit
**Auth**: Required
**Request body**:
```json
{ "answers": { "1": "A", "2": "list" } }
```
**Success 200**:
```json
{
  "success": true,
  "data": {
    "score": 5, "max_score": 5, "percentage": 100, "passed": true,
    "feedback": [
      { "question_id": 1, "correct": true, "correct_answer": "A", "student_answer": "A" }
    ]
  }
}
```

---

## Progress

### GET /progress
**Auth**: Required
**Success 200**:
```json
{
  "success": true,
  "data": {
    "total_chapters": 6,
    "completed_chapters": 3,
    "completion_percentage": 50.0,
    "chapters": [ { "chapter_id": 1, "status": "completed", "completed_at": "2026-03-20T10:00:00Z" } ],
    "quiz_scores": [ { "chapter_id": 1, "chapter_title": "Type Hints", "score": 8, "max_score": 10, "percentage": 80, "passed": true, "attempted_at": "2026-03-20T10:30:00Z" } ],
    "current_streak": 3
  }
}
```

### PUT /progress/{chapter_id}
**Auth**: Required
**Request body**: `{ "status": "completed" }`
**Success 200**: `{ "success": true, "data": { "chapter_id": 1, "status": "completed" } }`

---

## Search

### GET /search?q={query}
**Auth**: Required
**Success 200**:
```json
{
  "success": true,
  "data": {
    "query": "type hints",
    "results": [ { "chapter_id": 1, "chapter_title": "Type Hints", "snippet": "...type hints improve code...", "relevance": 0.95 } ]
  }
}
```

---

## Access

### GET /access/check/{chapter_id}
**Auth**: Required
**Success 200**: `{ "success": true, "data": { "has_access": true, "chapter_id": 1 } }`
**No access**: `{ "success": true, "data": { "has_access": false, "tier_required": "premium" } }`

---

## Hybrid — Learning Path (Pro Only)

### POST /hybrid/learning-path/generate
**Auth**: Required (pro tier)
**Request body**: `{ "include_reasoning": true }`
**Success 200**:
```json
{
  "success": true,
  "data": {
    "id": 1, "generated_at": "...",
    "recommended_path": [ { "step": 1, "action": "review", "chapter_id": 2, "chapter_title": "...", "reason": "...", "estimated_minutes": 45, "priority": "high" } ],
    "reasoning": "Student shows foundational understanding...",
    "estimated_completion_days": 7,
    "key_focus_areas": ["Optional", "Generics"],
    "encouragement": "Keep going!",
    "tokens_used": 700, "cost_usd": 0.018, "is_active": true
  }
}
```
**Error 403**: `{ "detail": { "error_code": "pro_required", "current_tier": "free" } }`
**Error 429**: `{ "detail": { "error_code": "monthly_limit_exceeded", "used_usd": 5.0, "limit_usd": 5.0 } }`

### GET /hybrid/learning-path/current
**Auth**: Required (pro)
**Success 200**: Same shape as generate response
**Error 404**: `{ "detail": { "error_code": "no_active_path" } }`

### GET /hybrid/learning-path/history
**Auth**: Required (pro)
**Success 200**: `{ "success": true, "data": [ ...LearningPath array... ] }`

### DELETE /hybrid/learning-path/{path_id}
**Auth**: Required (pro)
**Success 200**: `{ "success": true, "message": "Path deactivated" }`

---

## Hybrid — LLM Assessments (Pro Only)

### GET /hybrid/assessments/{chapter_id}/questions
**Auth**: Required (pro)
**Success 200**:
```json
{ "success": true, "data": { "questions": [ { "id": 1, "chapter_id": 1, "question_text": "Explain...", "max_points": 10, "difficulty": "beginner" } ] } }
```
**Note**: `rubric` and `expected_concepts` are NOT included in response.

### POST /hybrid/assessments/{question_id}/submit
**Auth**: Required (pro)
**Request body**: `{ "answer": "Python added type hints in 3.5..." }`
**Validation**: answer must be 50–2000 chars
**Success 200**:
```json
{
  "success": true,
  "data": {
    "id": 1, "score": 7.5, "max_score": 10, "percentage": 75, "passed": true,
    "strengths": ["Correct syntax explanation"],
    "improvements": ["Did not mention Optional"],
    "missing_concepts": ["Optional", "Union"],
    "detailed_feedback": "Good foundational answer...",
    "model_answer_hint": "A complete answer should cover...",
    "cost_usd": 0.014
  }
}
```
**Error 422**: Answer too short/long
**Error 403**: Pro required

### GET /hybrid/assessments/attempts/my
**Auth**: Required (pro)
**Success 200**: `{ "success": true, "data": [ ...AssessmentAttempt array... ] }`

### GET /hybrid/assessments/attempts/{attempt_id}
**Auth**: Required (pro)
**Success 200**: `{ "success": true, "data": AssessmentAttempt }`

---

## Hybrid — My Usage (Pro Only)

### GET /hybrid/my-usage
**Auth**: Required (pro)
**Success 200**:
```json
{
  "success": true,
  "data": {
    "requests_today": 2,
    "tokens_this_month": 3400,
    "cost_this_month": 0.054,
    "monthly_limit_usd": 5.0,
    "remaining_usd": 4.946
  }
}
```

---

## Admin (No Auth)

### GET /admin/costs/summary
**Success 200**:
```json
{
  "success": true,
  "data": {
    "total_requests": 12,
    "total_tokens": 8400,
    "total_cost_usd": 0.18,
    "by_feature": [ { "feature": "adaptive_path", "requests": 5, "tokens": 3500, "cost_usd": 0.09 } ],
    "by_user": [ { "user_id": 1, "requests": 12, "tokens": 8400, "cost_usd": 0.18 } ],
    "by_day": [ { "date": "2026-03-24", "requests": 4, "tokens": 2800, "cost_usd": 0.06 } ]
  }
}
```

### PUT /admin/costs/set-tier/{user_id}?tier={tier}
**Success 200**: `{ "success": true, "message": "User 1 tier set to pro", "data": { "id": 1, "email": "...", "tier": "pro" } }`
**Error 400**: Invalid tier value

---

## Chat Proxy

### POST /chat
**No auth required** (key is server-side)
**Request body**:
```json
{
  "messages": [ { "role": "user", "content": "What are type hints?" } ],
  "tools": [ ... ]
}
```
**Success 200**: OpenAI ChatCompletion response format
**Error 503**: API key not configured
