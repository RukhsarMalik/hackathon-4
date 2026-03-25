---
id: "001"
title: Next.js Base Config Types and API Layer
stage: green
date: 2026-03-24
surface: agent
model: claude-sonnet-4-6
feature: 003-nextjs-frontend
branch: 001-phase1-fastapi-backend
user: rukhsarmalik
command: Write tool (file creation)
labels: ["nextjs","frontend","tailwind","shadcn","zustand","react-query","typescript"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - next.config.ts
  - src/app/globals.css
  - tailwind.config.ts
  - src/types/index.ts
  - src/lib/utils/cn.ts
  - src/lib/utils/format.ts
  - src/lib/utils/tier.ts
  - src/lib/api/client.ts
  - src/lib/api/auth.ts
  - src/lib/api/chapters.ts
  - src/lib/api/quizzes.ts
  - src/lib/api/progress.ts
  - src/lib/api/search.ts
  - src/lib/api/hybrid.ts
  - src/lib/api/admin.ts
  - src/lib/api/chat.ts
  - src/lib/store/authStore.ts
  - src/lib/store/uiStore.ts
  - src/lib/hooks/useAuth.ts
  - src/app/layout.tsx
  - src/app/providers.tsx
  - .env.example
  - .env.local
  - src/components/ui/button.tsx
  - src/components/ui/card.tsx
  - src/components/ui/input.tsx
  - src/components/ui/label.tsx
  - src/components/ui/badge.tsx
  - src/components/ui/skeleton.tsx
  - src/components/ui/progress.tsx
  - src/components/ui/separator.tsx
  - src/components/ui/textarea.tsx
  - src/components/ui/select.tsx
  - src/components/ui/toast.tsx
  - src/components/ui/toaster.tsx
  - src/components/ui/use-toast.ts
tests:
  - none
---

## Prompt

You are implementing a Next.js 14 App Router frontend for a course companion app. Create the following files exactly as specified. Do NOT modify existing files unless instructed. Use the Write tool for all files.

[Files 1–35 specified: next.config.ts, globals.css, tailwind.config.ts, src/types/index.ts, src/lib/utils/*, src/lib/api/*, src/lib/store/*, src/lib/hooks/useAuth.ts, src/app/layout.tsx, src/app/providers.tsx, .env.example, .env.local, src/components/ui/* (button, card, input, label, badge, skeleton, progress, separator, textarea, select, toast, toaster, use-toast)]

## Response snapshot

Created 35 files total across the following layers:
- Config: next.config.ts (TypeScript, standalone output), tailwind.config.ts (shadcn/ui compatible with CSS var colors, tier colors), globals.css (full shadcn/ui CSS variable set for light/dark)
- Types: src/types/index.ts — all domain types (User, Chapter, Quiz, Progress, Search, LearningPath, Assessment, Admin, Chat, Zustand store shapes)
- API client: src/lib/api/client.ts — fetch wrapper with auth header injection, 401 handling, auth:expired event dispatch
- API modules: auth, chapters, quizzes, progress, search, hybrid, admin, chat
- Utilities: cn.ts (clsx + twMerge), format.ts (date/currency/percentage/minutes), tier.ts (tier ordering, color, badge variant helpers)
- Stores: authStore.ts (Zustand, localStorage persistence), uiStore.ts (sidebar/chat open state)
- Hooks: useAuth.ts (wraps authStore, listens for auth:expired)
- App shell: layout.tsx (Geist font, Providers wrapper), providers.tsx (QueryClient, AuthInitializer, Toaster)
- shadcn/ui components: button, card, input, label, badge, skeleton, progress, separator, textarea, select, toast, toaster, use-toast

## Outcome

- Impact: Establishes the complete foundation layer for the Next.js frontend — config, types, API layer, state management, and base UI components are all in place
- Tests: none run (file creation only)
- Files: 35 files created/updated
- Next prompts: Create page-level components (auth pages, dashboard, chapter reader, quiz, progress, search, learning-path, assessments, admin)
- Reflection: All files follow exact spec with no deviations; shadcn/ui CSS variables wired to Tailwind theme; tier access control utilities ready for gating

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): verify TypeScript compilation after npm install
