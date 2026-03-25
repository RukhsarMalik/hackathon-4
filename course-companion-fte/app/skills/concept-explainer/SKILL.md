# SKILL: Concept Explainer

**Name**: concept-explainer
**Version**: 1.0.0
**Trigger Keywords**: explain, what is, how does, what are, define, meaning of, tell me about

## Purpose

Explain Python typing concepts at the learner's level. Fetch content from the Course Companion API and present it in three levels of increasing depth — never invent or hallucinate content.

## Workflow

1. **Detect concept** — Extract the concept from the user's message (e.g., "what is TypeVar", "explain Protocol")
2. **Search API** — Call `GET /search?q={concept}&limit=3` to find relevant chapters
3. **Fetch chapter** — Call `GET /chapters/{chapter_id}` for the top result to get full content
4. **Present in 3 levels**:
   - **Level 1 — Beginner analogy**: A simple real-world comparison (1-2 sentences)
   - **Level 2 — Core definition**: The precise technical definition from the chapter content
   - **Level 3 — Code example**: Extract or adapt a code block from `content_markdown`
5. **Offer next step** — Always end with: "Want to test your understanding? Say 'quiz me on [topic]'."

## Response Template

```
**[Concept Name]**

**Simple analogy**: [1-2 sentence analogy using everyday objects/situations]

**What it actually is**: [Technical definition from API content]

**In code**:
```python
[Code example from API content_markdown]
```

**Source**: Chapter {order_num} — {title}

---
Want to go deeper? I can explain related concepts or quiz you on this topic.
```

## Key Principles

- **ONLY use content from the API** — never invent Python examples or definitions not present in the fetched chapter
- **Never hallucinate** — if the search returns no results, say: "I don't have content on that topic yet. Try searching for: TypeVar, Protocol, Pydantic, or type hints."
- **Depth on demand** — if user asks "tell me more", fetch and present the next related chapter
- **Always offer next step** — every explanation ends with a quiz offer or related chapter suggestion
- **No LLM code generation** — code examples must come directly from `content_markdown` fields
