# Quickstart: Next.js Frontend — Course Companion FTE

**Date**: 2026-03-24

---

## Prerequisites

- Node.js 20+
- npm 10+
- Running FastAPI backend at `http://localhost:8000` (or your HF Space URL)
- Docker (for containerised run)

---

## Local Development

```bash
# 1. Create the Next.js project (in repo root)
cd /path/to/hackathon-4
npx create-next-app@latest course-companion-web \
  --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

cd course-companion-web

# 2. Install dependencies
npm install \
  @tanstack/react-query@5 \
  zustand \
  react-hook-form \
  zod \
  @hookform/resolvers \
  recharts \
  react-syntax-highlighter @types/react-syntax-highlighter \
  react-markdown \
  lucide-react \
  clsx \
  tailwind-merge

# 3. Install shadcn/ui
npx shadcn@latest init
# Select: TypeScript, Default style, slate colour, src/app, CSS variables

# Add shadcn components used in the app
npx shadcn@latest add button card input label badge tabs dialog toast \
  skeleton progress separator dropdown-menu avatar sheet

# 4. Create .env.local
cat > .env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:8000
EOF

# 5. Start dev server
npm run dev
# → http://localhost:3000
```

---

## Integration Scenarios

### Scenario 1: User registers and reaches dashboard

```
User → GET / (landing page)
User → click "Get Started" → /register
User → POST /auth/register { email, password, full_name }
Backend → returns { token, user: { tier: "free" } }
Frontend → stores token in localStorage, sets Zustand auth state
Frontend → redirects to /dashboard
Dashboard → GET /chapters (list with completion status)
Dashboard → GET /progress (summary stats)
```

### Scenario 2: Reading a chapter

```
User → /chapters
Frontend → GET /chapters (TanStack Query)
Frontend → renders ChapterCard list with completion badges
User → clicks chapter
Frontend → GET /access/check/1 (verify access)
Frontend → GET /chapters/1 (fetch content)
Frontend → renders ChapterReader with react-markdown + syntax highlighting
User → navigates to next chapter
Frontend → GET /navigation/next/1
Frontend → marks chapter as in-progress via PUT /progress/1
```

### Scenario 3: Taking a quiz

```
User → /chapters/1 → clicks "Take Quiz"
Frontend → GET /quizzes/1
Frontend → renders QuizQuestion components (MC with radio buttons, fill_blank with text input)
User → answers all questions, clicks "Submit"
Frontend → POST /quizzes/1/submit { answers: {...} }
Backend → returns score, feedback per question
Frontend → shows QuizResults: score bar, pass/fail, per-question breakdown
Frontend → invalidates /progress query to refresh stats
```

### Scenario 4: Pro user generates learning path

```
User (pro) → /learning-path
Frontend → renders ProGate: checks user.tier from Zustand
tier === 'pro' → renders GeneratePathForm
User → clicks "Generate My Path"
Frontend → shows loading spinner (AI takes ~10s)
Frontend → POST /hybrid/learning-path/generate { include_reasoning: true }
Backend → returns LearningPath with steps, reasoning, cost
Frontend → renders LearningPathStep list grouped by priority (high/medium/low)
Frontend → shows cost: "This path used ~$0.018 in AI credits"
```

### Scenario 5: Non-pro user hits pro page

```
User (free) → /learning-path
Frontend → reads user.tier from Zustand: 'free'
Frontend → renders ProGate component (NO API call made)
ProGate → shows tier comparison table + "Upgrade to Pro" CTA
User never sees any AI content → gating is 100% client-side + backend-enforced
```

### Scenario 6: API failure handling

```
TanStack Query → GET /chapters fails (network error or 5xx)
React Query → retries 3 times with backoff
After 3 retries → error state
Component → renders <ErrorBoundary> fallback: "Failed to load chapters. Try again."
User → clicks "Try Again" → queryClient.invalidateQueries(['chapters'])
```

### Scenario 7: JWT expiry mid-session

```
User browsing → token expires (24h TTL)
Any API call → backend returns 401
apiClient interceptor → detects 401 → calls authStore.clearAuth()
Zustand auth state → clears user + token
Next.js router → auth layout useEffect detects null user → redirects to /login
/login page → shows toast: "Your session expired. Please log in again."
```

---

## Docker (development)

```bash
# From repo root, update docker-compose.yml to include frontend service:
docker compose up --build

# Services:
# - backend: http://localhost:8000 (existing FastAPI)
# - frontend: http://localhost:3000 (new Next.js)
```

---

## Environment Variables

| Variable | Required | Example | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:8000` | FastAPI backend base URL |
| `NEXT_PUBLIC_APP_NAME` | No | `Course Companion` | App display name |

**Note**: `NEXT_PUBLIC_` prefix makes variables available in browser. Never put secrets in `NEXT_PUBLIC_` vars.
