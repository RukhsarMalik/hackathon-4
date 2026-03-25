# Research: Next.js Frontend — Course Companion FTE

**Date**: 2026-03-24
**Branch**: 003-nextjs-frontend
**Method**: Expert knowledge synthesis (WebSearch unavailable)

---

## 1. JWT Auth Strategy — localStorage vs httpOnly Cookies

**Decision**: localStorage for JWT token storage with an axios interceptor for Bearer headers.

**Rationale**: The FastAPI backend issues plain JWT Bearer tokens (not cookies). The frontend is a pure SPA-style client with no Next.js server-side rendering of authenticated routes — all data fetching happens client-side via API calls. Using localStorage keeps the implementation simple, consistent with the backend contract, and avoids CSRF complexity. Route protection is handled via a `useAuth` hook + redirect in client layout components.

**Security note**: localStorage tokens are vulnerable to XSS; mitigated by strict Content Security Policy headers and no use of `dangerouslySetInnerHTML` except in sanitized chapter content (use `DOMPurify`).

**Alternatives considered**:
- httpOnly cookies: Ideal for SSR but requires a Next.js server layer to set/read cookies as proxy — adds complexity without benefit since all APIs are external FastAPI.
- next-auth: Overkill for a simple email+password flow against a custom backend JWT.

---

## 2. State Management

**Decision**: Zustand for global client state (auth, user, tier) + TanStack Query (React Query v5) for all server state (chapters, quizzes, progress, etc.).

**Rationale**: Zustand is minimal and TypeScript-friendly for auth state that needs to persist and be accessed anywhere. TanStack Query handles caching, background refetch, loading/error states, and stale-while-revalidate for API data — eliminating manual useEffect+useState patterns. The combination is the current industry standard for Next.js client-heavy apps.

**Alternatives considered**:
- Redux Toolkit: Too verbose for this scale; no added benefit.
- Context API alone: No caching, no background refetch, causes re-render storms.
- SWR: Good, but TanStack Query has better TypeScript support, mutation handling, and devtools.

---

## 3. Data Fetching

**Decision**: TanStack Query (React Query v5) with a custom typed `apiClient` wrapper over `fetch`.

**Rationale**: All data in this app is user-specific and auth-dependent — Server Components with static fetching are not appropriate. TanStack Query provides loading/error/success states out of the box, automatic retry, background refetch on focus, and query invalidation for mutations. The custom API client centralises the base URL, auth header injection, and error normalisation.

**Component boundary**: Pages are `"use client"` with Suspense boundaries wrapping data-fetching components. Layout components (Navbar, Sidebar) are Server Components only if they need no auth-aware data.

**Alternatives considered**:
- Native `fetch` in useEffect: Requires manual loading/error/caching logic in every component.
- SWR: Lighter, but mutation and dependent query patterns are less ergonomic.
- Server Components with `fetch`: Not viable since all data requires the user's JWT token at runtime.

---

## 4. UI Component Library

**Decision**: shadcn/ui (Radix UI primitives + Tailwind CSS) with components copied into `src/components/ui/`.

**Rationale**: shadcn/ui is not a runtime dependency — components are source files owned by the project. This gives full control over styling without fighting an opinionated library. Radix UI primitives provide accessible, unstyled base components (Dialog, Select, Tabs, etc.). Tailwind CSS handles all styling.

**Folder convention**:
```
src/components/ui/          ← shadcn/ui generated components (button, card, dialog, etc.)
src/components/layout/      ← Navbar, Sidebar, Footer
src/components/chapters/    ← ChapterCard, ChapterReader, CodeBlock
src/components/quiz/        ← QuizQuestion, QuizResults, OptionButton
src/components/progress/    ← ProgressChart, StatCard, StreakBadge
src/components/pro/         ← ProGate, LearningPathStep, AssessmentForm
src/components/shared/      ← Skeleton, ErrorBoundary, EmptyState, Toast
```

**Alternatives considered**:
- Material UI / Chakra UI: Runtime CSS-in-JS, larger bundle, harder to customise.
- Mantine: Good but heavier than needed; shadcn/ui + Tailwind matches the hackathon aesthetic.

---

## 5. Charting Library

**Decision**: Recharts (v2 with TypeScript).

**Rationale**: Recharts is the most popular React-native charting library with first-class TypeScript support, responsive containers, and composable chart primitives. The required charts (line chart for score history, bar chart for chapter scores, radial/progress bar for completion) are all trivially implemented. Zero canvas API needed.

**Alternatives considered**:
- Chart.js / react-chartjs-2: Canvas-based, imperative API, less idiomatic React.
- Victory: Good API but heavier bundle and less community support.
- Visx (Airbnb): Powerful but low-level; too much boilerplate for hackathon timeline.

---

## 6. Code Syntax Highlighting

**Decision**: `react-syntax-highlighter` with the `Prism` renderer and `vscDarkPlus` theme.

**Rationale**: Simple integration, no build-time step, renders in client components. Chapter content from the API contains code blocks that need highlighting at runtime. `react-syntax-highlighter` wraps Prism into a React component with theme support.

**Alternatives considered**:
- shiki: Superior quality, tree-sitter parsing, can be server-rendered — preferred if more time available. For hackathon timeline, react-syntax-highlighter is simpler.
- `highlight.js` + dangerouslySetInnerHTML: Security risk, requires DOMPurify wrapper.

---

## 7. Server vs Client Components

**Decision**: Primarily Client Components (`"use client"`) for all auth-dependent pages. Server Components only for the landing page, pricing page, and static layout shells.

**Rationale**: 100% of meaningful data (chapters, progress, quizzes, pro features) requires the user's JWT token which is only available client-side. Forcing Server Components would require a BFF (backend for frontend) proxy layer that re-authenticates requests — unnecessary complexity for a hackathon project. Client Components + TanStack Query gives the same performance profile with Suspense + skeletons.

**Hybrid pattern used**:
- `(auth)` route group: Server Components (no user data needed)
- `(app)` route group: `layout.tsx` is a Client Component that checks auth and redirects unauthenticated users
- Static pages (landing, pricing): Server Components

---

## 8. Docker Setup

**Decision**: Next.js `output: 'standalone'` in `next.config.ts` with a multi-stage Dockerfile.

**Rationale**: Standalone output bundles only the necessary Node.js files and `node_modules` into a minimal production image (~150MB vs ~1GB for a full install). The image runs `server.js` directly without needing the full Next.js CLI.

**Dockerfile pattern**:
```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

**Alternatives considered**:
- `output: 'export'` (static export): Cannot use API routes or middleware; ruled out.
- Full image without standalone: ~1GB image, slow CI, wasteful.

---

## Summary: Final Stack

| Concern | Choice | Version |
|---------|--------|---------|
| Framework | Next.js App Router | 14.x |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 3.x |
| UI components | shadcn/ui + Radix UI | latest |
| Auth state | Zustand | 4.x |
| Server state | TanStack Query | 5.x |
| HTTP client | fetch (native) via typed wrapper | built-in |
| Charts | Recharts | 2.x |
| Code highlighting | react-syntax-highlighter | 15.x |
| Validation | Zod | 3.x |
| Forms | react-hook-form | 7.x |
| Icons | lucide-react | latest |
| Markdown | react-markdown | 9.x |
| Container | Docker multi-stage standalone | - |
| Tests | Jest + React Testing Library + Playwright | latest |
