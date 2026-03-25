# API Contract: Quizzes

**Router prefix**: `/quizzes`
**Auth required**: Yes (Bearer token)

---

## GET /quizzes/{chapter_id}

**Purpose**: Fetch a chapter's quiz questions WITHOUT correct answers.
ChatGPT App presents questions to student one at a time.

**Path params**: `chapter_id` (integer)

`200 OK`:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "chapter_id": 1,
    "title": "Chapter 1 Quiz",
    "pass_threshold": 70.0,
    "questions": [
      {
        "id": 1,
        "question_text": "Which Python version introduced structural pattern matching?",
        "question_type": "multiple_choice",
        "options": ["A) Python 3.8", "B) Python 3.9", "C) Python 3.10", "D) Python 3.11"]
      },
      {
        "id": 2,
        "question_text": "Python 3.12 supports PEP 695 type parameter syntax.",
        "question_type": "true_false",
        "options": ["True", "False"]
      },
      {
        "id": 3,
        "question_text": "The walrus operator `:=` is formally known as the ___ operator.",
        "question_type": "fill_blank",
        "options": null
      }
    ]
  },
  "message": null
}
```

**Note**: `correct_answer`, `accepted_synonyms`, and `explanation` are NEVER
returned in this endpoint.

`403 Forbidden` (free user requests premium chapter quiz):
```json
{
  "success": false,
  "error_code": "upgrade_required",
  "message": "This quiz requires a Premium subscription.",
  "data": null
}
```

`404 Not Found` (no quiz for this chapter):
```json
{
  "success": false,
  "error_code": "quiz_not_found",
  "message": "No quiz found for this chapter.",
  "data": null
}
```

---

## POST /quizzes/{chapter_id}/submit

**Purpose**: Submit all answers for a chapter quiz. Backend grades deterministically
and returns per-question results with pre-written explanations.

**Path params**: `chapter_id` (integer)

**Request body**:
```json
{
  "answers": [
    {"question_id": 1, "answer": "C) Python 3.10"},
    {"question_id": 2, "answer": "True"},
    {"question_id": 3, "answer": "assignment"}
  ]
}
```

**Grading rules**:
- `multiple_choice`: exact string match with `correct_answer`
- `true_false`: case-insensitive match with `correct_answer`
- `fill_blank`: case-insensitive match with `correct_answer` OR any string in `accepted_synonyms`
- Missing question answers count as incorrect

`201 Created`:
```json
{
  "success": true,
  "data": {
    "attempt_id": 42,
    "score": 80.0,
    "passed": true,
    "correct_count": 4,
    "total_questions": 5,
    "results": [
      {
        "question_id": 1,
        "is_correct": true,
        "correct_answer": "C) Python 3.10",
        "explanation": "Python 3.10 introduced structural pattern matching via PEP 634."
      },
      {
        "question_id": 3,
        "is_correct": false,
        "correct_answer": "assignment",
        "explanation": "The walrus operator := is the assignment expression operator (PEP 572)."
      }
    ]
  },
  "message": "Quiz submitted! You scored 80.0% — PASSED!"
}
```

`403` (access denied — same as GET).

---

## GET /quizzes/{chapter_id}/result/{attempt_id}

**Purpose**: Retrieve a past quiz attempt result.

**Path params**: `chapter_id` (integer), `attempt_id` (integer)

`200 OK`:
```json
{
  "success": true,
  "data": {
    "attempt_id": 42,
    "score": 80.0,
    "passed": true,
    "correct_count": 4,
    "total_questions": 5,
    "submitted_at": "2026-03-23T14:30:00Z",
    "results": [...]
  },
  "message": null
}
```

`404 Not Found`:
```json
{
  "success": false,
  "error_code": "attempt_not_found",
  "message": "Quiz attempt not found.",
  "data": null
}
```

`403 Forbidden` (attempt belongs to different user):
```json
{
  "success": false,
  "error_code": "forbidden",
  "message": "You do not have access to this attempt.",
  "data": null
}
```
