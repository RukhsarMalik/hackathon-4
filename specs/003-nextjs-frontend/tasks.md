# Tasks: Next.js Frontend — Course Companion FTE

**Input**: Design documents from `/specs/003-nextjs-frontend/`
**Branch**: `003-nextjs-frontend`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅ quickstart.md ✅

**Organization**: Tasks grouped by user story. Each story independently testable. Build order follows the 18-step sequence from spec.md.

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Create the Next.js project, install all dependencies, configure tooling.

- [X] T00- [X] T001 Scaffold Next.js 14 App Router project at `course-companion-web/` using `create-next-app` with TypeScript, Tailwind CSS, ESLint, src/ directory, and `@/*` import alias
- [X] T00- [X] T002 Install runtime dependencies: `@tanstack/react-query@5 zustand react-hook-form zod @hookform/resolvers recharts react-syntax-highlighter react-markdown lucide-react clsx tailwind-merge` in `course-companion-web/package.json`
- [X] T00- [X] T003 [P] Install shadcn/ui via `npx shadcn@latest init` and add components: `button card input label badge tabs dialog toast skeleton progress separator dropdown-menu avatar sheet` to `course-companion-web/src/components/ui/`
- [X] T00- [X] T004 [P] Create `course-companion-web/src/types/index.ts` with all TypeScript types from data-model.md (User, AuthState, Chapter, QuizQuestion, QuizResult, Progress, LearningPath, AssessmentResult, UsageStats, AdminCostSummary, ChatMessage, ApiResponse)
- [X] T00- [X] T005 [P] Configure `course-companion-web/next.config.ts` with `output: 'standalone'` and `NEXT_PUBLIC_API_URL` environment variable support
- [X] T00- [X] T006 [P] Create `course-companion-web/.env.example` with `NEXT_PUBLIC_API_URL=http://localhost:8000` and `course-companion-web/.env.local` for development
- [X] T00- [X] T007 [P] Create `course-companion-web/src/lib/utils/cn.ts` with `clsx` + `tailwind-merge` helper, `course-companion-web/src/lib/utils/format.ts` with date/currency/percentage formatters, and `course-companion-web/src/lib/utils/tier.ts` with `isProUser`, `canAccessTier` helpers
- [X] T00- [X] T008 [P] Configure `course-companion-web/tailwind.config.ts` with custom colours, fonts, and shadcn/ui theme tokens

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: API client, auth store, and layout shell — blocks ALL user stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T00- [X] T009 Create `course-companion-web/src/lib/api/client.ts` — typed `fetch` wrapper that reads `NEXT_PUBLIC_API_URL`, injects `Authorization: Bearer <token>` from localStorage, normalises errors into `ApiError` shape, and throws on non-2xx responses
- [X] T010 [P] Create all API module files: `course-companion-web/src/lib/api/auth.ts` (register, login), `chapters.ts` (list, get, navigation), `quizzes.ts` (questions, submit), `progress.ts` (get, update), `search.ts`, `hybrid.ts` (path CRUD, assessment questions/submit, attempts, usage), `admin.ts` (summary, set-tier), `chat.ts` — each calling client.ts with correct endpoint from contracts/api-contracts.md
- [X] T011 Create `course-companion-web/src/lib/store/authStore.ts` — Zustand store with `user: User | null`, `token: string | null`, `setAuth(user, token)` (persists to localStorage), `clearAuth()` (removes from localStorage), and `initFromStorage()` bootstrap function
- [X] T012 [P] Create `course-companion-web/src/lib/store/uiStore.ts` — Zustand store for `sidebarOpen`, `chatOpen` toggle state
- [X] T013 Create `course-companion-web/src/lib/hooks/useAuth.ts` — hook that reads authStore, calls `initFromStorage` on mount, and provides `isLoading`, `isAuthenticated`, `user`, `tier` values
- [X] T014 Create `course-companion-web/src/app/layout.tsx` — root layout wrapping the app in `QueryClientProvider` (TanStack Query), a Zustand auth initialiser, and the shadcn/ui `Toaster`

**Checkpoint**: Foundation ready — API client + auth store + providers in place. User story implementation can begin.

---

## Phase 3: US1 — Authentication & Onboarding (Priority: P1) 🎯 MVP

**Goal**: Register, login, dashboard redirect, tier badge in nav, logout.

**Independent Test**: Register with `demo@test.com` → land on `/dashboard` showing "Free" tier → logout → redirected to `/login`.

- [X] T015 [US1] Create `course-companion-web/src/components/auth/RegisterForm.tsx` — react-hook-form + Zod schema (email, password min 6, full_name min 2), calls `api/auth.ts register()`, stores token via authStore on success, redirects to `/dashboard`
- [X] T016 [US1] Create `course-companion-web/src/components/auth/LoginForm.tsx` — react-hook-form + Zod schema, calls `api/auth.ts login()`, stores token, redirects to `/dashboard`, shows inline error on 401
- [X] T017 [US1] Create `course-companion-web/src/app/(auth)/register/page.tsx` — renders RegisterForm inside a centred card layout, link to login
- [X] T018 [US1] Create `course-companion-web/src/app/(auth)/login/page.tsx` — renders LoginForm inside a centred card layout, link to register; redirects to `/dashboard` if already authenticated
- [X] T019 [US1] Create `course-companion-web/src/components/layout/Navbar.tsx` — shows app logo, user avatar dropdown (name + tier badge coloured by tier), logout button that calls `authStore.clearAuth()` and routes to `/login`
- [X] T020 [US1] Create `course-companion-web/src/components/layout/Sidebar.tsx` — vertical nav with links: Dashboard, Chapters, Progress, Search; pro-only links: Learning Path 🔒, Assessments 🔒, AI Usage 🔒 (shown but visually locked for non-pro); Admin link at bottom
- [X] T021 [US1] Create `course-companion-web/src/app/(app)/layout.tsx` — protected layout that checks `useAuth()`, redirects to `/login` if unauthenticated, renders `<Navbar>` + `<Sidebar>` + `<ChatPanel>` + `{children}`
- [X] T022 [US1] Create `course-companion-web/src/app/page.tsx` — public landing page with hero section (headline, subheadline, "Get Started" CTA → `/register`), features grid (6 feature cards), tier comparison teaser, and footer

**Checkpoint**: US1 complete. Auth loop works. Protected routes redirect unauthenticated users.

---

## Phase 4: US2 — Course Browsing & Chapter Reading (Priority: P2)

**Goal**: List all chapters with completion status; open and read a chapter with next/prev navigation.

**Independent Test**: Login → `/chapters` shows all 6 chapters with difficulty badges → open Chapter 1 → content renders with code blocks → navigate to Chapter 2.

- [X] T023 [US2] Create `course-companion-web/src/lib/hooks/useChapters.ts` — TanStack Query hooks: `useChapterList()` (GET /chapters + merges progress data), `useChapter(id)` (GET /chapters/{id}), `useNavigation(id)` (GET /navigation/next|prev/{id})
- [X] T024 [P] [US2] Create `course-companion-web/src/components/chapters/ChapterCard.tsx` — card showing title, difficulty badge, tier requirement lock icon, estimated minutes, completion checkmark; `is_locked` prop disables click and shows upgrade tooltip
- [X] T025 [P] [US2] Create `course-companion-web/src/components/chapters/CodeBlock.tsx` — wraps `react-syntax-highlighter` with `Prism` renderer and `vscDarkPlus` theme; handles language detection from markdown fenced blocks
- [X] T026 [US2] Create `course-companion-web/src/components/chapters/ChapterReader.tsx` — renders chapter content via `react-markdown` with `CodeBlock` as code renderer; prev/next navigation buttons using `useNavigation()`; marks chapter in-progress via PUT /progress/{id} on mount
- [X] T027 [US2] Create `course-companion-web/src/app/(app)/chapters/page.tsx` — fetches chapter list via `useChapterList()`, renders grid of `ChapterCard` components with `PageSkeleton` while loading, `EmptyState` if none returned
- [X] T028 [US2] Create `course-companion-web/src/app/(app)/chapters/[id]/page.tsx` — renders `ChapterReader` for the given chapter id; shows `PageSkeleton` while loading; 403 response renders upgrade prompt; 404 renders not-found state; includes "Take Quiz" button linking to `/quizzes/[id]`
- [X] T029 [P] [US2] Create `course-companion-web/src/components/shared/PageSkeleton.tsx` — generic skeleton loader, `course-companion-web/src/components/shared/EmptyState.tsx` — empty state with icon + message + optional CTA, `course-companion-web/src/components/shared/ErrorBoundary.tsx` — catches render errors, shows retry button
- [X] T030 [US2] Create `course-companion-web/src/lib/hooks/useProgress.ts` — `useProgress()` query (GET /progress), `useUpdateProgress()` mutation (PUT /progress/{id}), invalidates progress query on success

**Checkpoint**: US2 complete. Chapters list and reader fully functional with real API data.

---

## Phase 5: US3 — Quiz Flow (Priority: P3)

**Goal**: Take a quiz (MC + fill-blank), submit, see results with per-question feedback.

**Independent Test**: Open Chapter 1 quiz → answer all questions → submit → results show score, pass/fail, and correct answers for each question.

- [X] T031 [US3] Create `course-companion-web/src/lib/hooks/useQuiz.ts` — manages quiz state machine (`idle` | `in_progress` | `submitted`), `useQuizQuestions(chapterId)` query, `useSubmitQuiz(chapterId)` mutation with answer map
- [X] T032 [P] [US3] Create `course-companion-web/src/components/quiz/QuizQuestion.tsx` — renders question text + answer area; for `multiple_choice`: radio button option group; for `fill_blank`: controlled text input; accepts `onChange(questionId, answer)` callback
- [X] T033 [P] [US3] Create `course-companion-web/src/components/quiz/QuizProgress.tsx` — question counter ("Question 3 of 8") + linear progress bar using shadcn/ui Progress
- [X] T034 [US3] Create `course-companion-web/src/components/quiz/QuizResults.tsx` — displays score badge (X/Y), pass/fail status with colour, percentage bar; per-question accordion showing correct answer vs student answer with ✅/❌ icons
- [X] T035 [US3] Create `course-companion-web/src/app/(app)/quizzes/[chapterId]/page.tsx` — orchestrates three states: (1) idle: loading screen then transition to in_progress; (2) in_progress: renders all `QuizQuestion` components + `QuizProgress` + Submit button (disabled until all answered); (3) submitted: renders `QuizResults` + "Back to Chapter" + "Retake" buttons; calls `useUpdateProgress` with 'completed' on passing score

**Checkpoint**: US3 complete. Full quiz flow functional including both question types and results screen.

---

## Phase 6: US4 — Progress Dashboard (Priority: P3)

**Goal**: Visual progress overview — completion percentage, quiz score history, chapter breakdown.

**Independent Test**: Login with activity data → `/progress` shows completion chart, score history line chart, and per-chapter stats. New user sees empty state with CTA.

- [X] T036 [P] [US4] Create `course-companion-web/src/components/progress/StatCard.tsx` — metric card with icon, value, label, and optional trend indicator
- [X] T037 [P] [US4] Create `course-companion-web/src/components/progress/ProgressChart.tsx` — Recharts `RadialBarChart` showing overall completion percentage; responsive container
- [X] T038 [P] [US4] Create `course-companion-web/src/components/progress/ScoreHistory.tsx` — Recharts `LineChart` of quiz scores over time (x: date, y: percentage); shows per-chapter bar chart (`BarChart`) below
- [X] T039 [US4] Create `course-companion-web/src/app/(app)/progress/page.tsx` — fetches `useProgress()`, renders 3 `StatCard` (chapters done, avg score, streak), `ProgressChart`, `ScoreHistory`; `PageSkeleton` while loading; `EmptyState` ("Start your first chapter!") when no data
- [X] T040 [US4] Create `course-companion-web/src/app/(app)/dashboard/page.tsx` — summary view: greeting with user name + tier badge, mini progress ring (ProgressChart), "Continue where you left off" last chapter card, recent quiz score, quick links to Chapters / Quizzes / pro features

**Checkpoint**: US4 complete. Progress dashboard shows real data from API with charts.

---

## Phase 7: US5 — Search (Priority: P3)

**Goal**: Search chapters by keyword, see results, navigate to matching chapter.

**Independent Test**: Type "type hints" in search → results appear within 1s → click result → navigate to Chapter 1.

- [X] T041 [US5] Create `course-companion-web/src/lib/hooks/useSearch.ts` — debounced search hook (300ms) calling GET /search?q={query} via TanStack Query with `enabled: query.length > 2`
- [X] T042 [US5] Create `course-companion-web/src/app/(app)/search/page.tsx` — search input with `useSearch()`, renders result list (chapter title + snippet + navigate link); empty state for no results; "No results for..." message; `PageSkeleton` during fetch

**Checkpoint**: US5 complete. Search works end-to-end with debouncing and navigation.

---

## Phase 8: US6 — Pro Features: Learning Path & AI Assessments (Priority: P2)

**Goal**: Pro users generate AI learning paths and take AI-graded assessments. Non-pro see upgrade prompt.

**Independent Test (pro)**: Login as pro → `/learning-path` → Generate → see step list within 15s → score and cost shown.
**Independent Test (free)**: Login as free → `/learning-path` → see tier comparison table + upgrade CTA, no API call made.

- [X] T043 [US6] Create `course-companion-web/src/components/pro/ProGate.tsx` — checks `user.tier !== 'pro'`; if true renders `TierCompare` + upgrade message; if false renders `{children}`; never calls pro APIs when gating
- [X] T044 [P] [US6] Create `course-companion-web/src/components/pro/TierCompare.tsx` — three-column table (Free / Premium / Pro) showing features per tier; "Upgrade to Pro" button that shows admin instructions for demo context
- [X] T045 [US6] Create `course-companion-web/src/lib/hooks/useHybrid.ts` — hooks: `useLearningPath()` (GET /hybrid/learning-path/current), `useGeneratePath()` mutation (POST /hybrid/learning-path/generate), `useDeletePath(id)` mutation, `useAssessmentQuestions(chapterId)`, `useSubmitAssessment(questionId)` mutation, `useMyUsage()`
- [X] T046 [P] [US6] Create `course-companion-web/src/components/pro/LearningPathStep.tsx` — single step card showing action badge (review/learn/practice/skip), chapter title, reason, estimated minutes, priority colour (red/yellow/green)
- [X] T047 [US6] Create `course-companion-web/src/app/(app)/learning-path/page.tsx` — wraps everything in `<ProGate>`; shows current path if exists (`useLearningPath()`); "Generate My Path" button triggers `useGeneratePath()` mutation with loading spinner ("AI is analysing your progress..."); renders grouped `LearningPathStep` list by priority; shows cost (`$X.XXX`); overall assessment + encouragement; "Regenerate" + "Delete" actions
- [X] T048 [P] [US6] Create `course-companion-web/src/components/pro/AssessmentForm.tsx` — textarea with char counter (50–2000), inline validation, submit button; disabled when outside range; shows cost reminder ("~$0.014 in AI credits")
- [X] T049 [US6] Create `course-companion-web/src/app/(app)/assessments/page.tsx` — wraps in `<ProGate>`; chapter selector list; navigates to `/assessments/[chapterId]` on selection
- [X] T050 [US6] Create `course-companion-web/src/app/(app)/assessments/[chapterId]/page.tsx` — fetches questions for chapter; renders one question at a time with `AssessmentForm`; on submit shows result: score badge, strengths/improvements lists, missing concepts chips, detailed feedback paragraph, model answer hint; "Next Question" button; past attempts summary
- [X] T051 [US6] Create `course-companion-web/src/app/(app)/usage/page.tsx` — wraps in `<ProGate>`; renders `useMyUsage()` data: requests today, tokens this month, cost this month, monthly limit, remaining budget bar (shadcn/ui Progress); `PageSkeleton` loading state

**Checkpoint**: US6 complete. Pro features gated and functional. Non-pro users see upgrade prompt.

---

## Phase 9: US7 — Pricing Page (Priority: P4)

**Goal**: Public pricing page visible to all visitors showing three tier cards.

**Independent Test**: Visit `/pricing` without authentication → three tier cards render correctly.

- [X] T052 [US7] Create `course-companion-web/src/app/pricing/page.tsx` — public Server Component; three `PricingCard` components (Free $0, Premium $9.99, Pro $19.99) each listing included features with ✅/❌; CTA buttons; "Currently on [tier]" badge for authenticated users reading tier from cookie/header (or gracefully absent for guests)

**Checkpoint**: US7 complete. Pricing page accessible without auth.

---

## Phase 10: US8 — Admin Panel (Priority: P4)

**Goal**: Cost summary dashboard and tier management, no auth required.

**Independent Test**: Visit `/admin` → total cost, by-feature table, by-user table render; enter user ID 1 and set to pro → confirmation shown.

- [X] T053 [US8] Create `course-companion-web/src/app/admin/page.tsx` — "use client"; fetches `useAdminCosts()` (GET /admin/costs/summary); renders 3 stat cards (total requests, tokens, cost); by-feature table; by-user table with clickable row linking to user detail; by-day bar chart; tier-change form (user ID input + tier select + submit → PUT /admin/costs/set-tier/{id}?tier={tier}); success/error toast

**Checkpoint**: US8 complete. Admin panel functional without authentication.

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Chat panel, settings, mobile pass, Docker, tests, README.

- [X] T054 Create `course-companion-web/src/components/layout/ChatPanel.tsx` — right slide-out sheet (shadcn/ui Sheet); message history with user/assistant bubbles; input + send button; calls POST /chat with `messages` array and course tool definitions; handles `tool_calls` in response by dispatching to the appropriate `api/*` function and sending result back; shows "Powered by GPT-4o-mini" footer
- [X] T055 Create `course-companion-web/src/app/(app)/settings/page.tsx` — account info display (name, email, tier); "Change Password" placeholder form (currently shows "Contact admin to change password" for demo); theme toggle (light/dark) using next-themes if installed, or stored in uiStore
- [X] T056 Mobile responsiveness pass — audit all pages at 375px / 768px / 1280px; fix Sidebar to use shadcn/ui Sheet on mobile (hamburger toggle via uiStore); ensure all tables scroll horizontally; ensure ChatPanel renders full-screen on mobile; check all form inputs are min 44px touch target
- [X] T057 [P] Create `course-companion-web/Dockerfile` — multi-stage build: `deps` stage installs prod deps, `builder` stage runs `npm run build` with standalone output, `runner` stage copies `.next/standalone` + static + public, exposes port 3000, runs `node server.js`
- [X] T058 [P] Update `course-companion-fte/docker-compose.yml` (or create `course-companion-web/docker-compose.yml`) to add `frontend` service: `build: course-companion-web/`, `ports: 3000:3000`, `environment: NEXT_PUBLIC_API_URL=http://backend:8000`, `depends_on: backend`
- [X] T059 [P] Write component tests in `course-companion-web/tests/unit/` using Jest + React Testing Library: `LoginForm.test.tsx` (renders, validates, submits), `QuizQuestion.test.tsx` (MC and fill_blank variants), `ProGate.test.tsx` (renders gate for free user, renders children for pro user)
- [X] T060 [P] Write Playwright E2E tests in `course-companion-web/tests/e2e/`: `auth.spec.ts` (register → dashboard → logout), `chapters.spec.ts` (open chapter → content renders), `quiz.spec.ts` (start → submit → see results) — using a local backend or MSW mock server
- [X] T061 Update `course-companion-web/README.md` — project overview, tech stack table, local dev setup commands, env vars reference, Docker run instructions, link to live HF Space demo, link to backend repo

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundation)**: Depends on Phase 1 — BLOCKS all user stories
- **Phase 3 (US1 Auth)**: Depends on Phase 2 — MVP deliverable
- **Phase 4 (US2 Chapters)**: Depends on Phase 2 — can start after Phase 2 in parallel with US1 if staffed
- **Phase 5 (US3 Quiz)**: Depends on Phase 4 (chapter reader provides entry point) + Phase 2
- **Phase 6 (US4 Progress)**: Depends on Phase 2 — `useProgress` hook used by chapters and quiz
- **Phase 7 (US5 Search)**: Depends on Phase 2 only
- **Phase 8 (US6 Pro)**: Depends on Phase 3 (auth) + Phase 2
- **Phase 9 (US7 Pricing)**: Depends on Phase 3 (layout) — standalone otherwise
- **Phase 10 (US8 Admin)**: Depends on Phase 2 only (no auth needed)
- **Phase 11 (Polish)**: Depends on all user story phases complete

### User Story Dependencies

- **US1 (P1)**: No story dependencies — start first
- **US2 (P2)**: No story dependencies — can parallel US1 after Foundation
- **US3 (P3)**: Soft dependency on US2 (chapters page links to quiz)
- **US4 (P3)**: No story dependencies — hooks used by US2/US3 but independently buildable
- **US5 (P3)**: No story dependencies
- **US6 (P2)**: Depends on US1 (needs auth + ProGate)
- **US7 (P4)**: No dependencies — public page
- **US8 (P4)**: No dependencies — no auth needed

### Parallel Opportunities

- T003, T004, T005, T006, T007, T008 — all Phase 1 setup tasks [P] run in parallel
- T010, T011, T012 — foundation API modules + stores in parallel after T009
- T024, T025, T029 — chapter components in parallel after T023
- T032, T033 — quiz components in parallel after T031
- T036, T037, T038 — progress chart components in parallel
- T043, T044, T045, T046, T048 — pro components in parallel after T043

---

## Parallel Example: Phase 2 (Foundation)

```
# Launch simultaneously after T009 (client.ts):
Task T010: Create all API module files (auth, chapters, quizzes, progress, search, hybrid, admin, chat)
Task T011: Create authStore.ts (Zustand)
Task T012: Create uiStore.ts (Zustand)
# Then T013 (useAuth hook) after T011
# Then T014 (root layout) after T013
```

## Parallel Example: US2 (Chapters)

```
# After T023 (useChapters hook):
Task T024: ChapterCard.tsx         ← parallel
Task T025: CodeBlock.tsx           ← parallel
Task T029: Shared components       ← parallel
# Then T026 (ChapterReader) after T025
# Then T027 (chapters list page) after T024, T029
# Then T028 (chapter reader page) after T026
```

---

## Implementation Strategy

### MVP First (US1 + US2 = Working Course Reader)

1. Complete Phase 1 (Setup) — ~1h
2. Complete Phase 2 (Foundation) — ~1h
3. Complete Phase 3 (US1 Auth) — ~2h → **Demo: register + login + dashboard**
4. Complete Phase 4 (US2 Chapters) — ~2h → **Demo: read a chapter**
5. **STOP and VALIDATE**: Full read flow works end-to-end
6. Deploy/demo if ready

### Full Incremental Delivery

```
Phase 1+2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7 → Phase 8 → Phase 9 → Phase 10 → Phase 11
 Setup      US1 Auth  US2 Read  US3 Quiz  US4 Prog  US5 Srch  US6 Pro   Pricing   Admin     Polish
  (2h)       (2h)      (2h)      (1.5h)    (1h)      (0.5h)    (3h)      (0.5h)    (0.5h)    (2h)
                                                                                            Total: ~15h
```

---

## Notes

- `[P]` = different files, no shared dependencies — safe to implement simultaneously
- `[USN]` = traceability to user story N from spec.md
- Every page uses TanStack Query — no raw `useEffect` + `fetch` patterns
- No mock data in any component — loading skeletons handle wait states
- `ProGate` must never call pro APIs — gating is purely local tier check
- JWT 401 handling is in `api/client.ts` — all API modules get it for free
- Commit after each phase checkpoint
- Test each story independently before moving to the next phase
