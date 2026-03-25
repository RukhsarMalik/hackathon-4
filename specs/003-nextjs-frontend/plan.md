# Implementation Plan: Next.js Frontend — Course Companion FTE

**Branch**: `003-nextjs-frontend` | **Date**: 2026-03-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/003-nextjs-frontend/spec.md`

---

## Summary

Build a production-quality Next.js 14 (App Router) web frontend for Course Companion FTE — the Phase 3 Web App per the constitution. The frontend consumes the existing FastAPI backend (Phase 1 + Phase 2), exposes all 6 required course features, enforces tier-based access gates client-side (backed by server enforcement), and provides two pro-only hybrid intelligence features (Learning Path + AI Assessments). The app is containerised with Docker and responsive from 375px to 1440px.

---

## Technical Context

**Language/Version**: TypeScript 5.x + Node.js 20 LTS
**Framework**: Next.js 14 (App Router, `"use client"` dominant pattern)
**Primary Dependencies**: TanStack Query 5, Zustand 4, react-hook-form 7, Zod 3, Recharts 2, shadcn/ui + Radix UI, Tailwind CSS 3, react-markdown, react-syntax-highlighter, lucide-react
**Storage**: No server-side storage — JWT in localStorage, all data from FastAPI backend
**Testing**: Jest + React Testing Library (unit/component), Playwright (E2E key flows)
**Target Platform**: Web browser — desktop (1440px) + tablet (768px) + mobile (375px)
**Project Type**: Web application (frontend only, connects to existing backend)
**Performance Goals**: LCP < 2.5s, all pages meaningful within 2s on broadband
**Constraints**: No mock data in production code; real API integration throughout; responsive ≥ 375px
**Scale/Scope**: 18 pages/routes, 3 user tiers, 2 pro AI features, Docker deployment

---

## Constitution Check

**Phase**: Phase 3 Web App ✅

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Zero-Backend-LLM | ✅ PASS | Frontend makes no LLM calls; all AI is in FastAPI hybrid endpoints |
| II. Hybrid Intelligence is Premium-Only | ✅ PASS | `/learning-path` and `/assessments` pages hard-gated on `tier === 'pro'` |
| III. Dual Frontend Architecture | ✅ PASS | This IS the required Phase 3 Next.js Web App |
| IV. Six Required Features | ✅ PASS | All 6 covered: Content (chapters), Navigation (prev/next), Q&A (search+chat), Quizzes, Progress, Freemium Gate |
| V. Agent Skills as First-Class Artifacts | ✅ PASS | Chat sidebar uses existing backend SKILL.md runtime via `/chat` proxy |
| VI. Phased Delivery | ✅ PASS | Phase 1 and Phase 2 backend untouched; this is additive Phase 3 |

**Gate result**: PASS — no violations. Proceed to implementation.

---

## Project Structure

### Documentation (this feature)

```text
specs/003-nextjs-frontend/
├── plan.md              ← This file
├── research.md          ← Tech stack decisions
├── data-model.md        ← TypeScript types
├── quickstart.md        ← Integration scenarios
├── contracts/
│   └── api-contracts.md ← All API endpoint contracts
├── checklists/
│   └── requirements.md  ← Spec quality checklist
└── tasks.md             ← Phase 2 output (/sp.tasks — NOT YET)
```

### Source Code (repository root)

```text
course-companion-web/              ← NEW: Next.js 14 App Router project
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   ├── (app)/
│   │   │   ├── layout.tsx         ← Protected layout (auth check + Sidebar)
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx
│   │   │   ├── chapters/
│   │   │   │   ├── page.tsx       ← Chapter list
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx   ← Chapter reader
│   │   │   ├── quizzes/
│   │   │   │   └── [chapterId]/
│   │   │   │       └── page.tsx   ← Quiz flow (3 states)
│   │   │   ├── progress/
│   │   │   │   └── page.tsx
│   │   │   ├── search/
│   │   │   │   └── page.tsx
│   │   │   ├── learning-path/
│   │   │   │   └── page.tsx       ← Pro gate + AI path
│   │   │   ├── assessments/
│   │   │   │   ├── page.tsx       ← Chapter selector
│   │   │   │   └── [chapterId]/
│   │   │   │       └── page.tsx   ← Q&A flow
│   │   │   ├── usage/
│   │   │   │   └── page.tsx       ← Pro AI usage stats
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   ├── admin/
│   │   │   └── page.tsx           ← No auth required
│   │   ├── pricing/
│   │   │   └── page.tsx           ← Public page
│   │   ├── layout.tsx             ← Root layout (providers)
│   │   ├── page.tsx               ← Landing page (public)
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                    ← shadcn/ui generated components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ... (shadcn generated)
│   │   ├── layout/
│   │   │   ├── Navbar.tsx         ← Top nav with user + tier badge
│   │   │   ├── Sidebar.tsx        ← Left nav with route links
│   │   │   ├── Footer.tsx
│   │   │   └── ChatPanel.tsx      ← Right slide-out AI chat
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   └── RegisterForm.tsx
│   │   ├── chapters/
│   │   │   ├── ChapterCard.tsx
│   │   │   ├── ChapterReader.tsx  ← react-markdown + CodeBlock
│   │   │   └── CodeBlock.tsx      ← react-syntax-highlighter wrapper
│   │   ├── quiz/
│   │   │   ├── QuizQuestion.tsx   ← MC + fill_blank variants
│   │   │   ├── QuizProgress.tsx   ← Question counter
│   │   │   └── QuizResults.tsx    ← Score + per-question feedback
│   │   ├── progress/
│   │   │   ├── ProgressChart.tsx  ← Recharts bar chart
│   │   │   ├── ScoreHistory.tsx   ← Recharts line chart
│   │   │   └── StatCard.tsx
│   │   ├── pro/
│   │   │   ├── ProGate.tsx        ← Upgrade prompt for non-pro users
│   │   │   ├── TierCompare.tsx    ← Tier comparison table
│   │   │   ├── LearningPathStep.tsx
│   │   │   └── AssessmentForm.tsx ← Textarea + char counter + submit
│   │   └── shared/
│   │       ├── PageSkeleton.tsx
│   │       ├── ErrorBoundary.tsx
│   │       └── EmptyState.tsx
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts          ← Typed fetch wrapper + auth header injector
│   │   │   ├── auth.ts            ← /auth/* API functions
│   │   │   ├── chapters.ts        ← /chapters/* API functions
│   │   │   ├── quizzes.ts         ← /quizzes/* API functions
│   │   │   ├── progress.ts        ← /progress/* API functions
│   │   │   ├── search.ts          ← /search API function
│   │   │   ├── hybrid.ts          ← /hybrid/* API functions
│   │   │   ├── admin.ts           ← /admin/* API functions
│   │   │   └── chat.ts            ← /chat API function
│   │   ├── store/
│   │   │   ├── authStore.ts       ← Zustand: user, token, setAuth, clearAuth
│   │   │   └── uiStore.ts         ← Zustand: sidebar/chat open state
│   │   ├── hooks/
│   │   │   ├── useAuth.ts         ← Auth state + redirect logic
│   │   │   ├── useChapters.ts     ← TanStack Query hooks for chapters
│   │   │   ├── useQuiz.ts         ← Quiz state machine hook
│   │   │   ├── useProgress.ts     ← Progress query + mutation hooks
│   │   │   ├── useSearch.ts       ← Debounced search hook
│   │   │   └── useHybrid.ts       ← Learning path + assessment hooks
│   │   └── utils/
│   │       ├── cn.ts              ← clsx + tailwind-merge helper
│   │       ├── format.ts          ← Date, currency, percentage formatters
│   │       └── tier.ts            ← Tier check helpers (canAccess, isProUser)
│   └── types/
│       └── index.ts               ← All TypeScript types (from data-model.md)
├── public/
│   └── logo.svg
├── tests/
│   ├── unit/
│   │   ├── components/            ← React Testing Library component tests
│   │   └── hooks/                 ← Hook tests with renderHook
│   └── e2e/
│       ├── auth.spec.ts           ← Register + login flow
│       ├── chapters.spec.ts       ← Read chapter + progress update
│       └── quiz.spec.ts           ← Full quiz flow
├── .env.local                     ← NEXT_PUBLIC_API_URL (gitignored)
├── .env.example
├── Dockerfile
├── next.config.ts                 ← output: 'standalone'
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

**Structure Decision**: Single Next.js App Router project at `course-companion-web/`. This is the Phase 3 Web App; the existing FastAPI backend (`course-companion-fte/`) and HF Space (`hf-space-temp/`) are untouched.

---

## Complexity Tracking

> No constitution violations detected. No complexity justification needed.

---

## Architecture Decisions

### Decision 1: Client-dominant rendering ("use client" everywhere data-dependent)

All pages that show user-specific data (auth-dependent API calls) are Client Components using TanStack Query. This avoids a BFF proxy layer. Server Components used only for static pages (landing, pricing).

**Impact**: Slightly reduced SEO for app pages, but app pages don't need SEO — only the landing page does.

📋 Architectural decision detected: Client-dominant vs SSR-hybrid rendering strategy — Document reasoning? Run `/sp.adr nextjs-rendering-strategy`

### Decision 2: localStorage for JWT (not httpOnly cookies)

The FastAPI backend issues JWT tokens in response body — not as Set-Cookie headers. No BFF layer exists to set cookies. localStorage with API interceptor is the correct approach for this architecture.

📋 Architectural decision detected: JWT storage strategy (localStorage vs cookies) — Document? Run `/sp.adr jwt-storage-strategy`

### Decision 3: Course Companion Web as a standalone Next.js app (separate from hf-space-temp)

The existing `hf-space-temp` runs a plain HTML+JS UI. The new Next.js app is a separate project (`course-companion-web/`) that connects to the same backend. The HuggingFace Space continues serving `hf-space-temp` independently.

---

## Phase 0: Research (Complete)

See [research.md](./research.md) for all technology decisions.

**No NEEDS CLARIFICATION items remain.**

---

## Phase 1: Design & Contracts (Complete)

- **Data model**: See [data-model.md](./data-model.md) — all TypeScript types defined
- **API contracts**: See [contracts/api-contracts.md](./contracts/api-contracts.md) — all endpoints specified
- **Integration scenarios**: See [quickstart.md](./quickstart.md) — 7 scenarios covering all flows

---

## Implementation Notes for Tasks Phase

The 18-step build order from the spec maps to implementation phases:

| Step | Phase | Complexity |
|------|-------|------------|
| 1. Next.js setup | Setup | Low |
| 2. Types + API client + Zustand | Setup | Medium |
| 3. Layout components | Foundation | Medium |
| 4. Auth pages + useAuth | US1 | Medium |
| 5. Landing page | US1 | Low |
| 6. Dashboard + progress hooks | US4 | Medium |
| 7. Chapters list + reader | US2 | Medium |
| 8. Quiz flow (3 states) | US3 | High |
| 9. Progress dashboard + charts | US4 | Medium |
| 10. Search page | US5 | Low |
| 11. Pro pages (LP + Assessments) | US6 | High |
| 12. Pricing page | US7 | Low |
| 13. Admin panel | US8 | Low |
| 14. Settings page | misc | Low |
| 15. Mobile responsiveness pass | Polish | Medium |
| 16. Docker frontend service | Deploy | Medium |
| 17. Tests | QA | High |
| 18. README update | Docs | Low |
