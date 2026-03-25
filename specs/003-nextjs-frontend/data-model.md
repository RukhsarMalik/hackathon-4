# Data Model: Next.js Frontend — Course Companion FTE

**Date**: 2026-03-24
**Note**: These are TypeScript frontend types. They mirror the FastAPI backend schemas.

---

## Core Types

### User / Auth

```typescript
// Auth state (Zustand store)
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
}

interface User {
  id: number;
  email: string;
  full_name: string;
  tier: 'free' | 'premium' | 'pro';
}

interface RegisterData {
  email: string;
  password: string;
  full_name: string;
}

interface LoginData {
  email: string;
  password: string;
}

// Backend response shape for auth endpoints
interface AuthResponse {
  success: boolean;
  data: User & { token: string };
  message: string | null;
}
```

---

### Chapter

```typescript
interface Chapter {
  id: number;
  title: string;
  order: number;                        // Display order
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  content: string;                      // Markdown/HTML content
  tier_required: 'free' | 'premium' | 'pro';
  estimated_minutes: number;
}

interface ChapterListItem {
  id: number;
  title: string;
  order: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tier_required: 'free' | 'premium' | 'pro';
  estimated_minutes: number;
  // Injected client-side from progress data:
  is_completed?: boolean;
  is_locked?: boolean;
}

// Backend response shapes
interface ChaptersResponse {
  success: boolean;
  data: { chapters: Chapter[] };
}

interface ChapterResponse {
  success: boolean;
  data: Chapter;
}

interface NavigationResponse {
  success: boolean;
  data: { chapter_id: number | null; chapter_title: string | null };
}
```

---

### Quiz

```typescript
type QuestionType = 'multiple_choice' | 'fill_blank';

interface QuizQuestion {
  id: number;
  chapter_id: number;
  question_text: string;
  question_type: QuestionType;
  options: string[];       // Empty array for fill_blank
  points: number;
}

interface QuizSubmission {
  answers: Record<number, string>; // question_id → answer
}

interface QuizResult {
  score: number;
  max_score: number;
  percentage: number;
  passed: boolean;
  feedback: QuestionFeedback[];
}

interface QuestionFeedback {
  question_id: number;
  correct: boolean;
  correct_answer: string;
  student_answer: string;
}

// Quiz flow state (component-level)
type QuizState = 'idle' | 'in_progress' | 'submitted';

// Backend response shapes
interface QuizQuestionsResponse {
  success: boolean;
  data: { questions: QuizQuestion[] };
}

interface QuizSubmitResponse {
  success: boolean;
  data: QuizResult;
}
```

---

### Progress

```typescript
interface ChapterProgress {
  chapter_id: number;
  status: 'not_started' | 'in_progress' | 'completed';
  completed_at: string | null;
}

interface QuizScore {
  chapter_id: number;
  chapter_title: string;
  score: number;
  max_score: number;
  percentage: number;
  passed: boolean;
  attempted_at: string;
}

interface ProgressSummary {
  total_chapters: number;
  completed_chapters: number;
  completion_percentage: number;
  chapters: ChapterProgress[];
  quiz_scores: QuizScore[];
  current_streak: number;
}

// Backend response
interface ProgressResponse {
  success: boolean;
  data: ProgressSummary;
}
```

---

### Search

```typescript
interface SearchResult {
  chapter_id: number;
  chapter_title: string;
  snippet: string;
  relevance: number;
}

interface SearchResponse {
  success: boolean;
  data: { results: SearchResult[]; query: string };
}
```

---

### Hybrid / Pro Features

```typescript
// Learning Path
interface LearningPathStep {
  step: number;
  action: 'review' | 'learn' | 'practice' | 'skip';
  chapter_id: number;
  chapter_title: string;
  reason: string;
  estimated_minutes: number;
  priority: 'high' | 'medium' | 'low';
}

interface LearningPath {
  id: number;
  generated_at: string;
  recommended_path: LearningPathStep[];
  reasoning: string;                      // overall_assessment from LLM
  estimated_completion_days: number;
  key_focus_areas: string[];
  encouragement: string;
  tokens_used: number;
  cost_usd: number;
  is_active: boolean;
}

interface GeneratePathRequest {
  include_reasoning: boolean;
}

interface LearningPathResponse {
  success: boolean;
  data: LearningPath & { id: number; cost_usd: number };
}

// LLM Assessment
interface OpenQuestion {
  id: number;
  chapter_id: number;
  question_text: string;
  max_points: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  // NOTE: expected_concepts and rubric are NOT returned to frontend
}

interface AssessmentSubmission {
  answer: string;   // 50–2000 chars
}

interface AssessmentResult {
  id: number;
  score: number;
  max_score: number;
  percentage: number;
  passed: boolean;
  strengths: string[];
  improvements: string[];
  missing_concepts: string[];
  detailed_feedback: string;
  model_answer_hint: string;
  cost_usd: number;
}

interface QuestionsResponse {
  success: boolean;
  data: { questions: OpenQuestion[] };
}

interface AssessmentResponse {
  success: boolean;
  data: AssessmentResult;
}

// AI Usage
interface UsageStats {
  requests_today: number;
  tokens_this_month: number;
  cost_this_month: number;
  monthly_limit_usd: number;
  remaining_usd: number;
}

interface UsageResponse {
  success: boolean;
  data: UsageStats;
}
```

---

### Admin

```typescript
interface FeatureCostSummary {
  feature: string;
  requests: number;
  tokens: number;
  cost_usd: number;
}

interface UserCostSummary {
  user_id: number;
  requests: number;
  tokens: number;
  cost_usd: number;
}

interface DailyCostSummary {
  date: string;
  requests: number;
  tokens: number;
  cost_usd: number;
}

interface AdminCostSummary {
  total_requests: number;
  total_tokens: number;
  total_cost_usd: number;
  by_feature: FeatureCostSummary[];
  by_user: UserCostSummary[];
  by_day: DailyCostSummary[];
}

interface AdminCostResponse {
  success: boolean;
  data: AdminCostSummary;
}

interface SetTierResponse {
  success: boolean;
  message: string;
  data: { id: number; email: string; tier: string };
}
```

---

### Chat

```typescript
interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

interface ChatRequest {
  messages: ChatMessage[];
  tools?: ToolDefinition[];
}

interface ToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

interface ChatResponse {
  id: string;
  choices: Array<{
    message: {
      role: string;
      content: string | null;
      tool_calls?: ToolCall[];
    };
    finish_reason: string;
  }>;
}
```

---

### API Response Wrapper (generic)

```typescript
// All backend endpoints return this shape
interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string | null;
}

// Error shape from FastAPI (HTTPException)
interface ApiError {
  detail: string | Record<string, unknown>;
}
```

---

## Client-Side Store Shapes (Zustand)

```typescript
// Auth store
interface AuthStore {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
}

// UI store (global UI state)
interface UIStore {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  chatOpen: boolean;
  toggleChat: () => void;
}
```
