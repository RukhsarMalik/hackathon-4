# Course Companion Web

Next.js 14 App Router frontend for Course Companion FTE — a Python learning platform with AI-powered features.

## Tech Stack

| Concern | Choice |
|---------|--------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 + shadcn/ui |
| Auth state | Zustand 4 |
| Server state | TanStack Query 5 |
| HTTP client | fetch (native) via typed wrapper |
| Charts | Recharts 2 |
| Code highlighting | react-syntax-highlighter (Prism) |
| Forms | react-hook-form + Zod |
| Icons | lucide-react |
| Markdown | react-markdown |

## Local Development

### Prerequisites

- Node.js 20+
- npm 10+
- Running FastAPI backend at `http://localhost:8000`

### Setup

```bash
cd course-companion-web
npm install

# Configure API URL
cp .env.example .env.local
# Edit .env.local: NEXT_PUBLIC_API_URL=http://localhost:8000

# Start dev server
npm run dev
# → http://localhost:3000
```

## Environment Variables

| Variable | Required | Example | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:8000` | FastAPI backend base URL |
| `NEXT_PUBLIC_APP_NAME` | No | `Course Companion` | App display name |

## Docker

### Frontend only

```bash
cd course-companion-web
docker build -t course-companion-web .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://localhost:8000 course-companion-web
```

### Full stack (frontend + backend)

```bash
cd course-companion-web
docker compose up --build

# Services:
# - frontend: http://localhost:3000
# - backend:  http://localhost:8000
```

## Features

- **Auth**: Register / Login with JWT Bearer token (localStorage)
- **Chapters**: Browse and read all 6 Python chapters with syntax highlighting
- **Quizzes**: Multiple choice and fill-blank quizzes with instant feedback
- **Progress**: Completion charts, quiz score history, streak tracking
- **Search**: Debounced full-text search across all chapter content
- **AI Learning Path** (Pro): GPT-4 personalised learning roadmap
- **AI Assessments** (Pro): GPT-4 graded open-ended answers with detailed feedback
- **Admin**: Cost dashboard + tier management (no auth required)
- **Chat**: Floating AI assistant powered by GPT-4o-mini

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Login, Register
│   ├── (app)/              # Protected pages (dashboard, chapters, etc.)
│   ├── admin/              # Admin panel (no auth)
│   └── pricing/            # Public pricing page
├── components/
│   ├── ui/                 # shadcn/ui base components
│   ├── layout/             # Navbar, Sidebar, ChatPanel
│   ├── chapters/           # ChapterCard, ChapterReader, CodeBlock
│   ├── quiz/               # QuizQuestion, QuizProgress, QuizResults
│   ├── progress/           # StatCard, ProgressChart, ScoreHistory
│   ├── pro/                # ProGate, TierCompare, AssessmentForm
│   └── shared/             # PageSkeleton, EmptyState, ErrorBoundary
├── lib/
│   ├── api/                # Typed fetch wrappers for all endpoints
│   ├── hooks/              # TanStack Query hooks
│   ├── store/              # Zustand stores (auth, ui)
│   └── utils/              # cn, format, tier helpers
└── types/                  # All TypeScript interfaces
```

## Live Demo

Backend API: https://rukhsarmalik-course-companion-fte.hf.space
