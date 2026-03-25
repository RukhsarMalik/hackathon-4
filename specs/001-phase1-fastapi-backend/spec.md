# Feature Specification: Phase 1 — Course Companion FTE Deterministic Backend

**Feature Branch**: `001-phase1-fastapi-backend`
**Created**: 2026-03-23
**Status**: Draft
**Course Topic**: Modern Python with Typing

---

## Context & Constraints

**Zero-Backend-LLM (NON-NEGOTIABLE)**:
The backend MUST perform ZERO LLM inference. No LLM API calls, RAG
summarization, prompt orchestration, or agent loops anywhere in the backend
code. All intelligent reasoning happens in the ChatGPT App frontend.
Violation = immediate disqualification from Phase 1 scoring.

**Architecture**: User → ChatGPT App → Deterministic Backend
**Access tiers**: `free` (chapters 1–3 only), `premium` (all content),
`pro` (premium + Phase 2 hybrid feature flag)

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Student Accesses Course Content (Priority: P1)

A student opens the ChatGPT App and asks to learn about a Python typing topic.
The ChatGPT App fetches the relevant chapter from the backend and presents it
to the student educationally. Free-tier students access chapters 1–3. Premium
students unlock all 6. Attempting a locked chapter returns a clear upgrade
prompt.

**Why this priority**: Content delivery is the core value proposition. Without
it, none of the other features have value. It also enforces the freemium
business model.

**Independent Test**: A free-tier token fetches chapter 1 → full markdown
content returned. Same token fetches chapter 4 → 403 with `upgrade_required`.
Premium token fetches chapter 4 → full content returned.

**Acceptance Scenarios**:

1. **Given** an authenticated free-tier student, **When** they request a free
   chapter, **Then** the system returns full content (title, markdown body,
   estimated reading time).
2. **Given** an authenticated free-tier student, **When** they request a
   premium chapter, **Then** the system returns HTTP 403 with
   `error_code: "upgrade_required"` and a human-readable upgrade message.
3. **Given** an authenticated premium student, **When** they request any
   chapter, **Then** full content is returned regardless of `is_free` flag.
4. **Given** any authenticated student, **When** they list all chapters,
   **Then** metadata for ALL 6 chapters is returned (id, title, description,
   is_free, order_num) so free students know what premium content exists.

---

### User Story 2 — Student Navigates Between Chapters (Priority: P2)

A student finishes a chapter and wants to continue. The ChatGPT App fetches
next/previous chapter metadata and up to 3 related chapters (by keyword match)
to guide the learning journey. Navigation respects access tier.

**Why this priority**: Enables a structured learning path — the second most
critical element after content delivery.

**Independent Test**: Next from chapter 2 → chapter 3 metadata. Next from
chapter 6 → `is_last: true`. Related for chapter 2 → 3 chapters with
overlapping tags, no LLM.

**Acceptance Scenarios**:

1. **Given** a student on chapter N (not last), **When** next is requested,
   **Then** chapter N+1 metadata (id, title, description, is_free) is returned.
2. **Given** a student on the last chapter, **When** next is requested,
   **Then** `{data: null, is_last: true}` is returned.
3. **Given** a student on chapter 1, **When** previous is requested,
   **Then** `{data: null, is_first: true}` is returned.
4. **Given** any chapter, **When** related chapters are requested, **Then** up
   to 3 chapters with tag keyword overlap are returned, ordered by relevance
   score (keyword matching only — no LLM).

---

### User Story 3 — Student Searches for a Concept (Priority: P3)

A student asks the ChatGPT App to find content on a concept like "type hints."
The App calls the search endpoint, retrieves matched excerpts, and answers the
student grounded in course content only — no LLM inference in the backend.

**Why this priority**: Grounded Q&A is a core Zero-Backend-LLM feature.
Search enables it deterministically.

**Independent Test**: `GET /search?q=pydantic` returns at least 1 result from
chapter 3 with a ≤200-char excerpt. `GET /search?q=zzznonsense` returns empty
results with `success: true`.

**Acceptance Scenarios**:

1. **Given** a keyword query, **When** the student searches, **Then** up to 5
   results are returned with: chapter_id, chapter_title, matched_excerpt
   (≤200 chars), and relevance_score (keyword occurrence count).
2. **Given** a query matching no content, **When** searched, **Then** empty
   results array with `success: true` is returned.
3. **Given** a query and a chapter_id, **When** section search is called,
   **Then** only matched paragraphs within that chapter are returned.
4. **Given** any query, **Then** matching is case-insensitive substring only —
   NO semantic search, vector embeddings, or LLM of any kind.

---

### User Story 4 — Student Takes a Chapter Quiz (Priority: P2)

A student asks to be quizzed. The ChatGPT App fetches questions (without
answers), presents them one at a time, collects all answers, then submits in
batch for deterministic grading. The backend returns scores and pre-written
explanations for wrong answers.

**Why this priority**: Equal priority to navigation. Quizzes test learning —
the core educational value alongside structured content delivery.

**Independent Test**: Submit all correct answers for chapter 1 quiz → score
100%, `passed: true`. Submit all wrong → score 0%, `passed: false`, each
question shows `is_correct: false`, `correct_answer`, and `explanation`.

**Acceptance Scenarios**:

1. **Given** a chapter with a quiz, **When** fetched, **Then** questions are
   returned WITHOUT correct answers (question_text, question_type, options
   only).
2. **Given** submitted answers, **When** graded, **Then** multiple choice and
   true/false are graded by exact match; fill-in-blank by case-insensitive
   exact match or accepted synonym.
3. **Given** a completed submission, **Then** response includes: overall score
   (%), passed (bool, 70% threshold), and per-question: is_correct,
   correct_answer, pre-written explanation.
4. **Given** a past attempt_id, **When** result is requested, **Then** stored
   graded result is returned.
5. **Given** any quiz grading, **Then** NO LLM is used — pure rule-based logic.

---

### User Story 5 — Student Tracks Their Learning Progress (Priority: P3)

A student asks "how am I doing?" or checks their streak. The ChatGPT App
fetches progress stats and celebrates achievements. Students mark chapters
complete, log study sessions, and see completion percentage and streak.

**Why this priority**: Progress tracking drives retention. Builds on content
access.

**Independent Test**: Mark chapter 1 complete → progress shows 1/3 completed
(free user). Log sessions today and yesterday → streak = 2. Completion = 33.3%.

**Acceptance Scenarios**:

1. **Given** a student marks a chapter complete, **When** progress is fetched,
   **Then** `is_completed: true` and `completed_at` timestamp are set.
2. **Given** study sessions on N consecutive days ending today or yesterday,
   **When** stats are fetched, **Then** `current_streak` equals N.
3. **Given** a free-tier student, **When** stats are fetched, **Then**
   `completion_percentage` is computed over accessible chapters only (3 total).
4. **Given** any student, **When** stats are fetched, **Then** response
   includes: completion_percentage, chapters_completed count, current_streak
   (days), total_study_time_minutes.

---

### User Story 6 — Freemium Gate Controls Content Access (Priority: P1)

The system enforces access tiers. The ChatGPT App checks access before
fetching resources, enabling graceful upgrade prompts for free users who
attempt premium content.

**Why this priority**: Freemium gating is the monetization foundation.

**Independent Test**: Access check for free user on chapter 4 → `allowed:
false`. Same check for premium user → `allowed: true`. Tier endpoint returns
correct tier limits.

**Acceptance Scenarios**:

1. **Given** a free user checks access to chapter 4, **When** called, **Then**
   `{allowed: false, reason: "upgrade_required", upgrade_message: "..."}`.
2. **Given** a premium user checks any chapter, **When** called, **Then**
   `{allowed: true}`.
3. **Given** any user fetches their tier, **Then** response includes tier name,
   accessible chapter range, quiz access, and `hybrid_enabled` flag.
4. **Given** a pro user, **When** hybrid flag is checked, **Then**
   `hybrid_enabled: true` (Phase 2 readiness signal).

---

### Edge Cases

- Chapter not found → 404 with `error_code: "chapter_not_found"`.
- Quiz submission with missing answers → missing answers graded as incorrect.
- Session with zero or negative duration → 400 with `error_code: "invalid_duration"`.
- Duplicate email registration → 409 with `error_code: "email_already_registered"`.
- Expired or invalid JWT → 401 with `error_code: "invalid_token"`.

---

## Requirements *(mandatory)*

### Functional Requirements

**Authentication**

- **FR-001**: The system MUST allow students to register with email, password,
  and full name, returning a JWT token valid for 24 hours.
- **FR-002**: The system MUST allow registered students to log in and receive a
  new JWT token.
- **FR-003**: All protected endpoints MUST require a valid JWT token via
  `Authorization: Bearer <token>` header.

**Content Delivery**

- **FR-004**: The system MUST serve all 6 pre-written chapters on Modern Python
  with Typing, auto-loaded from seed data at startup.
- **FR-005**: The system MUST return full chapter markdown content to authorized
  users and HTTP 403 with `upgrade_required` to unauthorized users.
- **FR-006**: The system MUST return chapter summary (description field) without
  any LLM inference.
- **FR-007**: All content MUST be pre-written — zero on-the-fly generation.

**Navigation**

- **FR-008**: The system MUST return next and previous chapter metadata with
  `is_last` and `is_first` boundary flags.
- **FR-009**: The system MUST return up to 3 related chapters by tag keyword
  overlap — no LLM.

**Search**

- **FR-010**: The system MUST support case-insensitive keyword substring search
  across accessible chapters, returning up to 5 results with chapter_id,
  chapter_title, matched_excerpt (≤200 chars), and relevance_score.
- **FR-011**: The system MUST support scoped search within a single chapter.
- **FR-012**: Search MUST NOT use vector embeddings, semantic ranking, or any
  LLM inference.

**Quizzes**

- **FR-013**: The system MUST store 5 pre-written questions per chapter
  (30 total) including multiple choice, true/false, and fill-in-blank types.
- **FR-014**: The system MUST return quiz questions WITHOUT correct answers.
- **FR-015**: The system MUST grade submitted answers deterministically per
  question type; fill-in-blank accepts case-insensitive synonyms from a stored
  list.
- **FR-016**: The system MUST return per-question results with is_correct,
  correct_answer, and pre-written explanation (no LLM).
- **FR-017**: The system MUST persist quiz attempt results retrievable by
  attempt_id.
- **FR-018**: Pass threshold MUST be configurable, defaulting to 70%.

**Progress Tracking**

- **FR-019**: The system MUST allow students to mark any accessible chapter
  complete or incomplete.
- **FR-020**: The system MUST log study sessions with duration_minutes and
  optional chapter association.
- **FR-021**: The system MUST compute completion_percentage as
  `completed_chapters / total_accessible_chapters * 100`.
- **FR-022**: The system MUST compute current_streak as consecutive calendar
  days with at least one session, ending on today or yesterday.
- **FR-023**: All progress calculations MUST be deterministic — no LLM.

**Freemium Gate**

- **FR-024**: The system MUST enforce: free (chapters 1–3 + their quizzes),
  premium (all chapters + all quizzes), pro (premium + `hybrid_enabled: true`).
- **FR-025**: The system MUST provide an access-check endpoint returning
  `allowed`, `reason`, and `upgrade_message`.

**API Contract**

- **FR-026**: All responses MUST use the standard envelope:
  success → `{success: true, data: {...}, message: string|null}`;
  error → `{success: false, error_code: string, message: string, data: null}`.
- **FR-027**: `GET /health` MUST return 200 when the service is running.

**Agent Skills**

- **FR-028**: Four SKILL.md files MUST be present: concept-explainer,
  quiz-master, socratic-tutor, progress-motivator. Each MUST contain: metadata
  (name, version, trigger_keywords), purpose, workflow, response templates,
  and key principles.

### Key Entities

- **User**: Registered student with email, hashed_password, full_name, tier,
  and active status.
- **Chapter**: Course unit with title, description, markdown content,
  order_num, is_free flag, estimated_minutes, and comma-separated tags.
- **Quiz**: Set of questions for a chapter with a configurable pass threshold.
- **Question**: Quiz item with type (multiple_choice/true_false/fill_blank),
  options JSON, correct_answer, accepted_synonyms JSON, and pre-written
  explanation.
- **QuizAttempt**: Stored submission record with score, passed flag, and
  per-question results.
- **UserProgress**: Per-student per-chapter completion status and time spent.
- **StudySession**: A timed study event with date and duration in minutes.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All 6 features are operational and discoverable at `/docs`.
- **SC-002**: Access gate decisions are 100% accurate across all tier/resource
  combinations verified by automated tests.
- **SC-003**: Quiz grading produces correct scores for all question types —
  100% accuracy in automated tests.
- **SC-004**: Streak calculation is correct across 5+ test scenarios (0-day,
  1-day, 3-day, broken streak, streak starting yesterday).
- **SC-005**: Zero LLM API calls detected in backend code by audit
  (`grep -r "openai\|anthropic" app/` returns no matches).
- **SC-006**: Service starts with `docker-compose up --build` and all 6 chapters
  + 30 quiz questions load automatically from seed data.
- **SC-007**: All 4 SKILL.md files are present with all required sections.
- **SC-008**: Automated test suite covers all 6 features and all access control
  paths, with all tests passing.

### Assumptions

- SQLite is used for local development; logic is PostgreSQL-compatible for
  production.
- Local filesystem mock replaces Cloudflare R2 for development and testing.
- JWT HS256 with configurable secret is acceptable for Phase 1.
- Content management (admin CRUD) is out of scope — seed data is sufficient.
- `uv` is used exclusively for package management (not pip or poetry).

---

## Out of Scope (Phase 1)

- Any LLM API calls in backend
- Admin content management (CRUD for chapters/quizzes)
- Real-time features (WebSockets, SSE)
- Email verification or password reset
- Cloudflare R2 integration (local filesystem mock only)
- Phase 2 hybrid intelligence features
- Phase 3 Next.js web frontend
- Payment processing or subscription management
