# Feature Specification: Next.js Frontend — Course Companion FTE

**Feature Branch**: `003-nextjs-frontend`
**Created**: 2026-03-24
**Status**: Draft
**Input**: Production-quality Next.js frontend with full API integration, tier-aware UI, pro features, admin panel, and Docker support.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Authentication & Onboarding (Priority: P1)

A new visitor lands on the marketing/landing page, learns about the product, and creates a free account. An existing user logs in and is taken directly to their dashboard. The navigation always shows the current user's tier label.

**Why this priority**: Without auth, no other feature is accessible. This is the gate to all functionality.

**Independent Test**: A user can register, log in, see their dashboard with their tier label, and log out — completing the full auth loop with no other features required.

**Acceptance Scenarios**:

1. **Given** a new visitor on the landing page, **When** they click Register and submit valid details, **Then** they are logged in and redirected to the dashboard with "Free" tier shown in the nav.
2. **Given** a registered user, **When** they log in with correct credentials, **Then** they reach the dashboard within 2 seconds.
3. **Given** a logged-in user, **When** their JWT expires mid-session, **Then** they are redirected to the login page with a session-expired notification.
4. **Given** a user submitting invalid credentials, **When** login is attempted, **Then** an inline error message appears without a full page reload.
5. **Given** a logged-in user, **When** they click Logout, **Then** the token is cleared and they land on the login page.

---

### User Story 2 — Course Browsing & Chapter Reading (Priority: P2)

A logged-in user browses all Python course chapters, opens one to read its content, and navigates forward/backward between chapters. Chapter progress is tracked as chapters are read.

**Why this priority**: Core learning value — content consumption is the primary reason users are here.

**Independent Test**: A user can see the chapter list, open one chapter, read it, and see their progress update — the complete learning loop, no pro features needed.

**Acceptance Scenarios**:

1. **Given** a logged-in user on the Courses page, **When** the page loads, **Then** all chapters are listed with title, difficulty, and completion status shown.
2. **Given** a chapter list, **When** a user opens a chapter, **Then** the content renders with proper formatting, code blocks highlighted, and previous/next navigation available.
3. **Given** a user finishing a chapter, **When** they navigate away, **Then** that chapter is marked as in-progress or complete in their progress record.
4. **Given** a chapter requiring premium/pro access, **When** a free user tries to open it, **Then** an upgrade prompt is shown instead of the content.

---

### User Story 3 — Quiz Flow (Priority: P3)

A logged-in user takes a chapter quiz with multiple-choice and fill-in-the-blank questions. After submitting they see their score, pass/fail, and per-question correct/incorrect feedback. Past attempts are viewable.

**Why this priority**: Quizzes are the primary knowledge-check mechanism that completes the learn → test loop.

**Independent Test**: A user can start a quiz, answer all questions, submit, and see a full results screen — independently testable with no pro features required.

**Acceptance Scenarios**:

1. **Given** a user on a chapter page, **When** they start the quiz, **Then** all questions load with answer options rendered correctly for both question types.
2. **Given** a quiz in progress, **When** the user submits, **Then** a results screen shows score, passed/failed status, and per-question feedback.
3. **Given** a fill-in-the-blank question, **When** the user types their answer, **Then** a text input is shown and the answer is accepted for evaluation.
4. **Given** a previously completed quiz, **When** the user revisits, **Then** their best score is displayed with an option to retake.

---

### User Story 4 — Progress Dashboard (Priority: P3)

A logged-in user views their overall learning progress: chapters completed, quiz scores over time, and weak areas — displayed as visual charts and statistics.

**Why this priority**: Progress visibility motivates continued learning and surfaces where users need improvement.

**Independent Test**: A user opens the Progress page and sees real data charts based on their activity — no pro features required.

**Acceptance Scenarios**:

1. **Given** a user with completed chapters and quizzes, **When** they open the Progress page, **Then** charts show completion percentage, quiz score averages, and a chapter-by-chapter breakdown.
2. **Given** a brand-new user with no activity, **When** they open Progress, **Then** an empty state is shown with a prompt to start a chapter.
3. **Given** charts on the page, **When** they render, **Then** all data is sourced from the API — no hardcoded or placeholder values.

---

### User Story 5 — Search (Priority: P3)

A user can search across course chapters by keyword and navigate directly to a matching chapter.

**Why this priority**: Search reduces friction for users who know what they want to find.

**Independent Test**: Typing a keyword returns relevant results and clicking one navigates to the correct chapter.

**Acceptance Scenarios**:

1. **Given** a search bar accessible from anywhere in the app, **When** a user types a keyword, **Then** results appear within 1 second with chapter titles and short snippets.
2. **Given** search results, **When** a user clicks a result, **Then** they are taken to the relevant chapter.
3. **Given** a query matching nothing, **When** submitted, **Then** a clear "No results found" message is shown.

---

### User Story 6 — Pro Features: Learning Path & AI Assessments (Priority: P2)

A pro-tier user generates a personalised AI learning path based on their quiz scores and progress. They also take AI-graded open-ended written assessments and receive detailed feedback. Non-pro users see a clear upgrade prompt on these pages.

**Why this priority**: Pro features are the key revenue differentiator and must be discoverable, clearly gated, and functional for paying users.

**Independent Test**: A pro user generates a learning path and receives a response; a free user trying the same page sees only an upgrade prompt — both flows work independently.

**Acceptance Scenarios**:

1. **Given** a pro user on the Learning Path page, **When** they click "Generate My Path", **Then** an AI-generated personalised plan is displayed within 15 seconds.
2. **Given** a pro user on Assessments, **When** they submit a written answer (50–2000 chars), **Then** they receive an AI score (0–10), strengths, improvements, missing concepts, and a model answer hint.
3. **Given** a free or premium user, **When** they visit any pro-gated page, **Then** a tier comparison table and upgrade call-to-action is shown instead of the feature.
4. **Given** a pro user who has exceeded their monthly AI quota, **When** they try to generate a path, **Then** a "monthly limit reached" message with reset date is shown.

---

### User Story 7 — Pricing Page (Priority: P4)

Any visitor can view a pricing comparison between Free, Premium, and Pro tiers with feature lists and upgrade calls-to-action.

**Independent Test**: The pricing page renders correctly without any authentication required.

**Acceptance Scenarios**:

1. **Given** any visitor (logged in or not) on the pricing page, **When** it loads, **Then** three tier cards show features, prices, and CTA buttons.
2. **Given** a logged-in free user clicking "Upgrade to Pro", **When** they are directed, **Then** clear upgrade instructions are shown.

---

### User Story 8 — Admin Panel (Priority: P4)

An administrator views LLM cost usage summary broken down by user, feature, and day. They can set any user's tier directly from the panel.

**Independent Test**: The admin page loads without authentication and shows cost data; tier changes take effect immediately.

**Acceptance Scenarios**:

1. **Given** an admin on the Admin page, **When** it loads, **Then** total requests, tokens, and cost are shown grouped by feature and by user.
2. **Given** a user ID entered in the tier-change form, **When** submitted with a valid tier, **Then** a confirmation message shows the updated tier.

---

### Edge Cases

- What happens when the backend API is unreachable? → Each page shows an error boundary with a retry button; the app does not crash.
- What happens when the user's JWT expires mid-session? → Silent redirect to login with a session-expired toast notification.
- What happens when a chapter has no quiz? → The "Take Quiz" button is hidden; no broken state shown.
- What happens when an AI generation request times out (>30s)? → A timeout error with a retry option is shown; no infinite spinner.
- What happens when a user tries to register with an already-used email? → An inline validation error appears without a page reload.
- What happens when a quiz's options are unexpectedly missing? → The question is shown as text-only; the quiz remains submittable.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to register with email, password, and full name; a token is returned on success.
- **FR-002**: Users MUST be able to log in with email and password; invalid credentials show an inline error message.
- **FR-003**: The navigation MUST display the current user's tier (free / premium / pro) at all times when logged in.
- **FR-004**: Every data-fetching page MUST display skeleton loaders while the API response is pending.
- **FR-005**: Every data-fetching page MUST display an error state with a retry option if the API call fails.
- **FR-006**: The chapters list MUST display all available chapters with title, difficulty, and per-user completion status.
- **FR-007**: The chapter reader MUST render rich text content including highlighted code blocks and previous/next navigation.
- **FR-008**: The quiz flow MUST support multiple-choice and fill-in-the-blank question types in the same quiz.
- **FR-009**: Quiz results MUST show overall score, pass/fail status, and correct answer feedback per question.
- **FR-010**: The progress dashboard MUST display chapter completion percentage and quiz score history as charts.
- **FR-011**: Search MUST return results within 1 second and allow direct navigation to a matching chapter.
- **FR-012**: Pro-only pages MUST display an upgrade prompt (with tier comparison) to any user whose tier is not "pro".
- **FR-013**: The Learning Path page MUST allow pro users to trigger AI generation and display the resulting personalised plan.
- **FR-014**: The Assessments page MUST enforce a 50–2000 character answer limit with inline validation feedback.
- **FR-015**: The Assessments page MUST display AI feedback: score, strengths, improvements, missing concepts, and a model answer hint.
- **FR-016**: The AI Usage page MUST display the current pro user's monthly token usage and cost against their limit.
- **FR-017**: The Admin panel MUST display LLM cost summaries (by feature, by user, by day) with no authentication required.
- **FR-018**: The Admin panel MUST allow setting any user's tier by entering a user ID and selecting a tier.
- **FR-019**: The Pricing page MUST be publicly accessible (no auth required) and show all three tier feature comparisons.
- **FR-020**: The application MUST be containerisable as a Docker service and work alongside the existing backend container.
- **FR-021**: The application MUST be fully responsive and usable on screens from 375px (mobile) to 1440px (desktop).

### Key Entities

- **User**: Authenticated account with email, full name, tier (free/premium/pro), and JWT token stored client-side.
- **Chapter**: Course unit with id, title, order index, difficulty, HTML/markdown content, and access-tier requirement.
- **QuizQuestion**: Question with text, type (multiple-choice / fill-blank), options array (if MC), and correct answer.
- **QuizAttempt**: User's submission with score, pass/fail flag, and per-question result detail.
- **Progress**: Per-user tracking of completed chapters and quiz score history over time.
- **LearningPath**: AI-generated personalised study sequence for a pro user, with step-by-step recommendations.
- **AssessmentAttempt**: A pro user's written answer and the AI-generated graded feedback record.
- **LLMCostLog**: Record of each AI API call with tokens, cost, feature name, and user reference.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new user can register, read a chapter, take a quiz, and view progress — all within 5 minutes of first visit.
- **SC-002**: All pages display meaningful content within 2 seconds on a standard broadband connection.
- **SC-003**: Pro AI features (learning path generation) deliver a visible result within 15 seconds of user request.
- **SC-004**: A non-pro user accessing any pro-gated page receives an upgrade prompt 100% of the time with zero accidental content exposure.
- **SC-005**: The application renders without layout breaks on mobile (375px), tablet (768px), and desktop (1280px) viewports.
- **SC-006**: Zero unhandled JavaScript exceptions during standard user journeys (register → read → quiz → progress).
- **SC-007**: Admin cost summary accurately reflects real LLM usage data from the backend with no stale or mocked values.
- **SC-008**: All 18 build steps can be executed in order and result in a fully running, integrated application.

---

## Assumptions

- The existing FastAPI backend (Phase 1 + Phase 2) is deployed and accessible at a known base URL; the frontend consumes its REST API only.
- Authentication is JWT Bearer token based; tokens are stored client-side (localStorage or cookie) with no server-side session.
- The OpenAI-powered AI features are fully functional in the backend; the frontend calls existing endpoints.
- No real payment processing is required — tier upgrades are handled via the admin endpoint (hackathon/demo context).
- The chat sidebar connects to the existing `/chat` proxy endpoint (GPT-4o-mini).
- The backend API URL will be provided as an environment variable at build/runtime; no hardcoded production URLs.
- HuggingFace deployment DB resets on container restart are acceptable for this scope; persistent storage is out of scope.
