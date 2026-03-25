# API Contract: Progress Tracking

**Router prefix**: `/progress`
**Auth required**: Yes (Bearer token)
**Note**: Users can only access their own progress (`user_id` must match token subject).

---

## GET /progress/{user_id}

**Purpose**: Get full progress summary — all chapter completion statuses.

**Path params**: `user_id` (integer)

`200 OK`:
```json
{
  "success": true,
  "data": {
    "user_id": 1,
    "chapters": [
      {
        "chapter_id": 1,
        "chapter_title": "Introduction to Modern Python",
        "is_completed": true,
        "completed_at": "2026-03-20T10:00:00Z",
        "time_spent_minutes": 20
      },
      {
        "chapter_id": 2,
        "chapter_title": "Type Hints & Annotations",
        "is_completed": false,
        "completed_at": null,
        "time_spent_minutes": 5
      }
    ]
  },
  "message": null
}
```

`403 Forbidden` (user_id does not match token):
```json
{
  "success": false,
  "error_code": "forbidden",
  "message": "You can only view your own progress.",
  "data": null
}
```

---

## PUT /progress/{user_id}/chapters/{chapter_id}

**Purpose**: Mark a chapter as complete or incomplete. Upserts the UserProgress record.

**Path params**: `user_id`, `chapter_id`

**Request body**:
```json
{
  "is_completed": true
}
```

`200 OK`:
```json
{
  "success": true,
  "data": {
    "chapter_id": 1,
    "is_completed": true,
    "completed_at": "2026-03-23T15:00:00Z"
  },
  "message": "Chapter marked as complete!"
}
```

`403 Forbidden` (free user tries to mark premium chapter):
```json
{
  "success": false,
  "error_code": "upgrade_required",
  "message": "You must have access to a chapter to mark it complete.",
  "data": null
}
```

---

## GET /progress/{user_id}/stats

**Purpose**: Get aggregated learning statistics for the student.

**Calculations** (all deterministic):
- `completion_percentage` = `chapters_completed / total_accessible_chapters * 100`
- `current_streak` = consecutive calendar days with ≥1 StudySession, ending today or yesterday
- `total_study_time_minutes` = SUM of all session durations

`200 OK`:
```json
{
  "success": true,
  "data": {
    "user_id": 1,
    "completion_percentage": 33.3,
    "chapters_completed": 1,
    "total_accessible_chapters": 3,
    "current_streak": 3,
    "total_study_time_minutes": 75
  },
  "message": null
}
```

---

## POST /progress/{user_id}/session

**Purpose**: Log a study session.

**Request body**:
```json
{
  "duration_minutes": 30,
  "chapter_id": 2
}
```

**Validation**:
- `duration_minutes` must be ≥ 1

`201 Created`:
```json
{
  "success": true,
  "data": {
    "session_id": 7,
    "date": "2026-03-23",
    "duration_minutes": 30,
    "chapter_id": 2
  },
  "message": "Study session logged!"
}
```

`400 Bad Request` (invalid duration):
```json
{
  "success": false,
  "error_code": "invalid_duration",
  "message": "Session duration must be at least 1 minute.",
  "data": null
}
```
