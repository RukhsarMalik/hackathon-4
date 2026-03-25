# API Contract: Chapters, Navigation & Search

**Router prefixes**: `/chapters`, `/search`
**Auth required**: Yes (Bearer token) for all endpoints

---

## Feature 1: Content Delivery

### GET /chapters/

**Purpose**: List all chapter metadata (free + premium). Free users see all titles
but are blocked from premium content bodies.

**Query params**: None

`200 OK`:
```json
{
  "success": true,
  "data": {
    "chapters": [
      {
        "id": 1,
        "title": "Introduction to Modern Python",
        "description": "A tour of Python 3.10+ features...",
        "is_free": true,
        "order_num": 1,
        "estimated_minutes": 15
      },
      {
        "id": 4,
        "title": "Advanced Type Patterns",
        "description": "Literal types, TypeGuard, ParamSpec...",
        "is_free": false,
        "order_num": 4,
        "estimated_minutes": 25
      }
    ]
  },
  "message": null
}
```

---

### GET /chapters/{chapter_id}

**Purpose**: Get full chapter content including markdown body.

**Path params**: `chapter_id` (integer)

`200 OK` (authorized):
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Introduction to Modern Python",
    "description": "A tour of Python 3.10+ features...",
    "content_markdown": "## Introduction\n\nModern Python...",
    "is_free": true,
    "order_num": 1,
    "estimated_minutes": 15,
    "tags": "python,introduction,modern,features"
  },
  "message": null
}
```

`403 Forbidden` (free user requests premium chapter):
```json
{
  "success": false,
  "error_code": "upgrade_required",
  "message": "This chapter is available for Premium users. Upgrade to unlock all 6 chapters!",
  "data": null
}
```

`404 Not Found`:
```json
{
  "success": false,
  "error_code": "chapter_not_found",
  "message": "Chapter not found.",
  "data": null
}
```

---

### GET /chapters/{chapter_id}/summary

**Purpose**: Get chapter summary (description only — no markdown body, no LLM).

`200 OK`:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Introduction to Modern Python",
    "description": "A tour of Python 3.10+ features...",
    "is_free": true,
    "order_num": 1,
    "estimated_minutes": 15
  },
  "message": null
}
```

`403` and `404` same as above.

---

## Feature 2: Navigation

### GET /chapters/{chapter_id}/next

**Purpose**: Get the next chapter's metadata. Respects access tier.

`200 OK` (chapter N+1 exists and accessible):
```json
{
  "success": true,
  "data": {
    "id": 2,
    "title": "Type Hints & Annotations",
    "description": "...",
    "is_free": true,
    "order_num": 2,
    "estimated_minutes": 20
  },
  "is_last": false,
  "message": null
}
```

`200 OK` (at last chapter):
```json
{
  "success": true,
  "data": null,
  "is_last": true,
  "message": "You've reached the last chapter!"
}
```

---

### GET /chapters/{chapter_id}/previous

**Purpose**: Get the previous chapter's metadata.

`200 OK` (chapter N-1 exists):
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Introduction to Modern Python",
    "description": "...",
    "is_free": true,
    "order_num": 1,
    "estimated_minutes": 15
  },
  "is_first": false,
  "message": null
}
```

`200 OK` (at first chapter):
```json
{
  "success": true,
  "data": null,
  "is_first": true,
  "message": "You're at the beginning of the course!"
}
```

---

### GET /chapters/{chapter_id}/related

**Purpose**: Get up to 3 related chapters by tag keyword overlap. No LLM.

`200 OK`:
```json
{
  "success": true,
  "data": {
    "related": [
      {"id": 2, "title": "Type Hints & Annotations", "description": "...", "is_free": true, "order_num": 2, "estimated_minutes": 20},
      {"id": 4, "title": "Advanced Type Patterns", "description": "...", "is_free": false, "order_num": 4, "estimated_minutes": 25}
    ]
  },
  "message": null
}
```

---

## Feature 3: Search

### GET /search

**Purpose**: Keyword search across all accessible chapters.

**Query params**:
- `q` (string, required): search query
- `limit` (integer, optional, default=5, max=20): max results

`200 OK`:
```json
{
  "success": true,
  "data": {
    "query": "type hints",
    "results": [
      {
        "chapter_id": 2,
        "chapter_title": "Type Hints & Annotations",
        "matched_excerpt": "...Type hints were introduced in Python 3.5 via PEP 484...",
        "relevance_score": 7
      }
    ],
    "total": 1
  },
  "message": null
}
```

`200 OK` (no results):
```json
{
  "success": true,
  "data": {"query": "zzznonsense", "results": [], "total": 0},
  "message": null
}
```

---

### GET /search/sections

**Purpose**: Search within a specific chapter only.

**Query params**:
- `q` (string, required): search query
- `chapter_id` (integer, required): chapter to search within

`200 OK`:
```json
{
  "success": true,
  "data": {
    "query": "pydantic",
    "chapter_id": 3,
    "results": [
      {
        "matched_excerpt": "...Pydantic v2 provides runtime validation using Python type hints...",
        "relevance_score": 4
      }
    ],
    "total": 1
  },
  "message": null
}
```

`403` if chapter is not accessible to user's tier.
`404` if chapter does not exist.
