# API Contract: Freemium Access Gate

**Router prefix**: `/access`
**Auth required**: Yes (Bearer token)

---

## Tier Definitions

| Tier | Chapters | Quizzes | hybrid_enabled |
|------|----------|---------|----------------|
| `free` | 1–3 (is_free=True) | Chapters 1–3 only | False |
| `premium` | All 6 | All 6 | False |
| `pro` | All 6 | All 6 | True |

---

## GET /access/check/{user_id}/{resource_type}/{resource_id}

**Purpose**: Check if a user can access a specific resource before fetching it.
ChatGPT App uses this to pre-flight access and craft graceful upgrade messages.

**Path params**:
- `user_id` (integer)
- `resource_type` (string): `chapter` or `quiz`
- `resource_id` (integer): chapter_id or quiz_id

`200 OK` — access granted:
```json
{
  "success": true,
  "data": {
    "allowed": true,
    "reason": null,
    "upgrade_message": null
  },
  "message": null
}
```

`200 OK` — access denied (free user, premium resource):
```json
{
  "success": true,
  "data": {
    "allowed": false,
    "reason": "upgrade_required",
    "upgrade_message": "Chapter 4 is available with a Premium subscription ($9.99/mo). Upgrade to unlock all 6 chapters and quizzes!"
  },
  "message": null
}
```

`404 Not Found` (resource_id does not exist):
```json
{
  "success": false,
  "error_code": "resource_not_found",
  "message": "The requested resource was not found.",
  "data": null
}
```

`400 Bad Request` (invalid resource_type):
```json
{
  "success": false,
  "error_code": "invalid_resource_type",
  "message": "resource_type must be 'chapter' or 'quiz'.",
  "data": null
}
```

---

## GET /access/tier/{user_id}

**Purpose**: Get the user's current access tier and its limits. Useful for ChatGPT
App to display subscription status.

**Path params**: `user_id` (integer)

`200 OK`:
```json
{
  "success": true,
  "data": {
    "user_id": 1,
    "tier": "free",
    "max_chapter_order": 3,
    "hybrid_enabled": false,
    "accessible_chapters": 3,
    "total_chapters": 6,
    "upgrade_options": [
      {
        "tier": "premium",
        "price": "$9.99/mo",
        "benefit": "All 6 chapters + all quizzes"
      },
      {
        "tier": "pro",
        "price": "$19.99/mo",
        "benefit": "All Premium features + Adaptive Learning"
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
  "message": "You can only view your own tier information.",
  "data": null
}
```
