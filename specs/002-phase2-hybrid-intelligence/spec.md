# Feature Specification: Phase 2 — Hybrid Intelligence (Pro Features)

**Feature Branch**: `002-phase2-hybrid-intelligence`
**Created**: 2026-03-24
**Status**: Draft
**Input**: User description: "Phase 2 Hybrid Intelligence: Adaptive Learning Path and LLM-Graded Assessments for pro tier users"

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Pro Student Generates Adaptive Learning Path (Priority: P1)

A pro-tier student who has completed some chapters and taken quizzes wants to know the most effective order to continue learning, taking into account where they struggled. They explicitly request an AI-generated personalized learning plan.

**Why this priority**: This is the primary hybrid feature. It delivers direct educational value by surfacing personalized guidance that rule-based logic cannot produce. It is the main justification for the pro tier's AI capabilities.

**Independent Test**: Can be fully tested by registering a pro user, completing at least one quiz, requesting path generation, and verifying a structured plan is returned with chapter priorities. Delivers a standalone "my personalized study plan" value.

**Acceptance Scenarios**:

1. **Given** a pro user has completed 2 chapters and has quiz scores, **When** they request a learning path, **Then** they receive a structured, ordered sequence of chapters with priority levels, estimated time per chapter, and a brief personalized assessment.
2. **Given** a pro user has a weak area (quiz score < 70%), **When** the path is generated, **Then** those chapters are marked high-priority for review.
3. **Given** a pro user already has an active learning path, **When** they request it, **Then** the most recent active path is returned without triggering a new AI call.
4. **Given** a pro user wants to view their history, **When** they request past paths, **Then** all previously generated paths are returned with generation date and cost.
5. **Given** a pro user wants to deactivate an old path, **When** they delete it by ID, **Then** the path is marked inactive.

---

### User Story 2 — Pro Student Submits Written Answer for AI Grading (Priority: P1)

A pro-tier student who has read a chapter wants to test their conceptual understanding by writing a free-form answer to an open-ended question. They receive detailed rubric-based feedback that explains what they got right, what they missed, and how to improve.

**Why this priority**: This is the second core hybrid feature. It enables formative assessment that MCQ quizzes cannot provide — evaluating reasoning quality, partial credit, and concept depth. Critical for hackathon scoring.

**Independent Test**: Can be fully tested by creating a pro user, fetching open questions for a chapter, submitting a written answer, and verifying structured AI feedback (score, strengths, improvements, missing concepts) is returned and stored.

**Acceptance Scenarios**:

1. **Given** a pro user views a chapter, **When** they request open questions for that chapter, **Then** they receive questions without revealing the rubric or expected concepts.
2. **Given** a pro user submits a written answer (50–2000 characters), **When** the answer is evaluated, **Then** they receive a score (0–10), pass/fail status, list of strengths, improvements, missing concepts, detailed paragraph feedback, and a partial answer hint.
3. **Given** a pro user submits an answer under 50 characters, **When** submitted, **Then** a validation error is returned explaining the minimum length.
4. **Given** a pro user submits an answer over 2000 characters, **When** submitted, **Then** a validation error is returned explaining the maximum length.
5. **Given** a pro user wants to review past attempts, **When** they view their attempts, **Then** all past graded answers with scores and feedback are returned.

---

### User Story 3 — Non-Pro User Attempts Hybrid Feature (Priority: P2)

A free or premium (non-pro) user tries to access adaptive learning path or LLM assessment endpoints. They receive a clear error with upgrade guidance.

**Why this priority**: Enforcement of the pro-tier gate is critical for the business model and hackathon scoring. Must be tested explicitly to pass the "Premium Gating" criteria.

**Independent Test**: Fully testable by authenticating as a free or premium user and calling any `/hybrid/*` endpoint. Delivers the "pro gate enforced" value independently.

**Acceptance Scenarios**:

1. **Given** a free-tier user, **When** they call any hybrid endpoint, **Then** they receive a 403 error with error code `pro_required`, a human-readable upgrade message, and their current tier.
2. **Given** a premium-tier (non-pro) user, **When** they call any hybrid endpoint, **Then** they also receive 403 with the same upgrade guidance.

---

### User Story 4 — Pro User Views Their AI Usage Stats (Priority: P2)

A pro student wants transparency about how many AI requests they have made this month, what it has cost, and how close they are to their monthly limit.

**Why this priority**: Required for user transparency and cost guardrail enforcement. Supports the $5/month monthly limit feature.

**Independent Test**: Testable by making one LLM call then checking the usage endpoint to verify counts and cost are tracked.

**Acceptance Scenarios**:

1. **Given** a pro user has made AI requests, **When** they view their usage, **Then** they see requests today, tokens used this month, and cost this month.
2. **Given** a pro user's monthly cost reaches $5.00, **When** they attempt another hybrid call, **Then** they receive a 429 error indicating the monthly quota is exceeded and when it resets.

---

### User Story 5 — Admin Reviews System-Wide LLM Cost (Priority: P3)

An administrator or hackathon evaluator wants to see the total AI usage across all users, broken down by feature, user, and date.

**Why this priority**: Needed for the cost justification deliverable and hackathon scoring. Lower priority since it doesn't affect student experience.

**Independent Test**: Testable by making a few LLM calls then hitting the admin cost summary endpoint.

**Acceptance Scenarios**:

1. **Given** any user calls the admin cost summary, **When** the endpoint is called, **Then** totals by feature, user, and day are returned with total requests, tokens, and cost.
2. **Given** an admin queries a specific user's costs, **When** the user ID endpoint is called, **Then** a per-feature breakdown for that user is shown.

---

### Edge Cases

- What happens when a student has no quiz history (new pro user generating first path)? The system should generate a path treating all chapters as "learn" with default priority ordering.
- What happens when the AI service returns a malformed or non-JSON response? The request should fail gracefully with a 502/500 error; no cost should be logged for failed calls.
- What happens when a student has completed all chapters with scores > 85%? The learning path should reflect these as "skip" or "polish" with low priority.
- What happens if open questions for a chapter don't exist in the database? Return an empty list without error.
- What happens if the monthly limit check is race-conditioned (two simultaneous requests)? The system may allow slight overage but logs both; a strict cap is a production concern, not a hackathon constraint.

---

## Requirements *(mandatory)*

### Functional Requirements

**Core Pro Tier Gate**

- **FR-001**: All hybrid endpoints MUST reject requests from users with tier other than "pro" with a 403 response containing `error_code: pro_required`, current tier, and an upgrade message.
- **FR-002**: The pro-tier check MUST be a reusable dependency applied consistently to all hybrid routes.

**Hybrid Feature A — Adaptive Learning Path**

- **FR-003**: System MUST allow pro users to generate a personalized learning path by explicitly requesting it (never auto-triggered).
- **FR-004**: Path generation MUST incorporate the user's quiz scores, completed chapters, time spent per chapter, and identified weak areas (score < 70%).
- **FR-005**: The generated path MUST return an ordered list of chapters with: action type (review/learn/practice/skip), reason, estimated time, and priority (high/medium/low).
- **FR-006**: Path generation MUST include an overall student assessment, estimated completion days, key focus areas, and a motivational message.
- **FR-007**: Chapters with scores > 85% MAY be marked "skip"; chapters with scores < 70% MUST be marked "review" with high priority.
- **FR-008**: The generated path MUST be persisted in the database and retrievable via GET endpoints without triggering another LLM call.
- **FR-009**: System MUST support deactivating a learning path by ID.
- **FR-010**: Pro users MUST be able to retrieve their current (most recent active) path and full history of past paths.

**Hybrid Feature B — LLM-Graded Assessments**

- **FR-011**: System MUST provide open-ended questions per chapter for pro users WITHOUT exposing the rubric or expected concepts in the response.
- **FR-012**: Pro users MUST be able to submit written answers between 50 and 2000 characters; answers outside this range MUST be rejected with a 422 validation error.
- **FR-013**: Answer evaluation MUST return: numeric score (0–10, decimals allowed), pass/fail (threshold: 7.0/10), list of strengths, list of improvements, missing concepts, detailed feedback (≤150 words), and a partial answer hint.
- **FR-014**: All graded attempts MUST be persisted and retrievable by the submitting user.
- **FR-015**: The rubric used for grading MUST NOT be returned to the student in any response.

**Cost Tracking System**

- **FR-016**: Every successful LLM call MUST log input tokens, output tokens, total tokens, cost in USD, feature name, and timestamp.
- **FR-017**: System MUST calculate cost per request using Sonnet pricing (input: $0.000003/token, output: $0.000015/token).
- **FR-018**: System MUST enforce a configurable per-user monthly cost limit (default $5.00); requests exceeding this limit MUST be rejected with a 429 response BEFORE any LLM call is made.
- **FR-019**: Pro users MUST be able to view their own usage statistics (requests today, tokens this month, cost this month).
- **FR-020**: An admin cost summary endpoint MUST return aggregate cost data by feature, user, and date.

**Isolation and Non-Regression**

- **FR-021**: All hybrid routes MUST be under the `/hybrid/*` prefix, clearly isolated from Phase 1 routes.
- **FR-022**: Phase 1 endpoints MUST continue to function without modification; zero LLM calls in Phase 1 routes.
- **FR-023**: The AI API key MUST be read exclusively from environment variables; never hardcoded.

**Seed Data and Documentation**

- **FR-024**: System MUST include at least 2 open questions per chapter (12 total for 6 chapters) covering varying difficulty levels.
- **FR-025**: Two SKILL.md files MUST be created: one for adaptive path guidance and one for LLM assessment guidance, each referencing the correct API endpoints.
- **FR-026**: A cost analysis document MUST be created explaining per-feature token estimates, cost per request, and monthly cost projections for 100 pro users.

### Key Entities

- **LearningPath**: AI-generated personalized study plan for a user. Stores input snapshot (scores, completed chapters, weak areas), LLM output (ordered path, reasoning), cost metadata, and active/inactive status.
- **OpenQuestion**: An open-ended question associated with a chapter. Contains question text, rubric (hidden from students), expected concepts, difficulty, and max points.
- **LLMAssessmentAttempt**: A submitted and AI-graded answer. Links user, question, student answer, score, detailed feedback fields (strengths, improvements, missing concepts, hint), and cost metadata.
- **LLMCostLog**: A per-call record of LLM token usage and cost. Used for monthly limit enforcement, user-facing usage stats, and admin cost dashboard.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Pro-tier gate is 100% effective — free and premium users receive 403 on all hybrid endpoints in automated tests.
- **SC-002**: Adaptive learning path generation returns a valid structured plan for a pro user who has taken at least one quiz, without error.
- **SC-003**: LLM assessment grading returns a score, pass/fail, strengths, improvements, missing concepts, feedback, and hint for any valid written answer.
- **SC-004**: Every LLM call creates a corresponding cost log entry — after 5 test calls, the admin cost summary reflects exactly 5 entries.
- **SC-005**: A user who has accumulated $5.00 in monthly AI costs receives a 429 response on the next hybrid call; the cost log shows no additional entry (no LLM was called).
- **SC-006**: All Phase 1 automated tests continue to pass unchanged after Phase 2 deployment (zero regression).
- **SC-007**: Answer validation correctly rejects answers shorter than 50 characters and longer than 2000 characters with 422 status.
- **SC-008**: Admin cost summary endpoint returns data grouped by feature and user without authentication.
- **SC-009**: Two SKILL.md files exist (adaptive-path-explainer and llm-assessment-guide) referencing correct endpoints.
- **SC-010**: `docs/phase2_cost_analysis.md` exists with feature-level token estimates, per-request cost, and monthly projections for 100 users.

---

## Assumptions

- Phase 1 is complete and its database models (User with tier field, Chapter, QuizAttempt, Progress/StudySession) are available for querying by Phase 2 services.
- The `User.tier` field supports values `"free"`, `"premium"`, `"pro"`.
- The Anthropic Python SDK and `ANTHROPIC_API_KEY` environment variable will be available before testing hybrid features.
- SQLite is used in development; schema remains PostgreSQL-compatible for production.
- If no study session / time-per-chapter data exists for a user, zero time is assumed without error.
- Admin cost endpoints have no authentication for hackathon demo scope; production deployments would add auth.
- The monthly limit of $5.00 per pro user is configurable via `HYBRID_MONTHLY_LIMIT_USD` environment variable.

---

## Constraints and Non-Goals

**Constraints**:
- Exactly 2 LLM-powered features — no more.
- LLM features accessible ONLY to `tier = "pro"` users; no exceptions.
- All hybrid features MUST be user-initiated; zero automatic or background LLM calls.
- All hybrid routes MUST be isolated under `/hybrid/*` prefix.

**Non-Goals**:
- No changes to Phase 1 code or database models.
- No LLM calls in Phase 1 routes.
- No streaming responses (synchronous request-response only).
- No per-request rate limiting beyond the monthly cost cap.
- No payment processing or tier upgrade flow (mocked tiers for hackathon).
- No authentication on admin cost endpoints (acknowledged limitation for hackathon scope).

---

## Dependencies

- Phase 1 FastAPI backend complete and tested.
- `anthropic` Python SDK (new dependency to add to `pyproject.toml` / `requirements`).
- `ANTHROPIC_API_KEY` environment variable provisioned in `.env`.
- Phase 1 database tables: `user`, `chapter`, `quizattempt` (or equivalent), progress/study session tracking.
