// All TypeScript types for the Course Companion Web frontend

// =====================
// Auth / User
// =====================

export interface User {
  id: number
  email: string
  full_name: string
  tier: 'free' | 'premium' | 'pro'
}

export interface RegisterData {
  email: string
  password: string
  full_name: string
}

export interface LoginData {
  email: string
  password: string
}

export interface AuthResponse {
  success: boolean
  data: User & { token: string }
  message: string | null
}

// =====================
// Chapters
// =====================

export interface Chapter {
  id: number
  title: string
  description: string
  order_num: number
  is_free: boolean
  estimated_minutes: number
  content_markdown?: string
  tags?: string[]
}

export interface ChapterListItem {
  id: number
  title: string
  description: string
  order_num: number
  is_free: boolean
  estimated_minutes: number
  is_completed?: boolean
  is_locked?: boolean
}

export interface ChaptersResponse {
  success: boolean
  data: { chapters: ChapterListItem[] }
}

export interface ChapterResponse {
  success: boolean
  data: Chapter
}

export interface NavigationResponse {
  success: boolean
  data: { id: number; title: string; order_num: number; is_free: boolean; estimated_minutes: number } | null
}

// =====================
// Quiz
// =====================

export type QuestionType = 'multiple_choice' | 'fill_blank'

export interface QuizQuestion {
  id: number
  chapter_id: number
  question_text: string
  question_type: QuestionType
  options: string[]
  points: number
}

export interface QuizSubmission {
  answers: Record<number, string>
}

export interface QuizResult {
  attempt_id: number
  score: number
  passed: boolean
  correct_count: number
  total_questions: number
  results: QuestionFeedback[]
}

export interface QuestionFeedback {
  question_id: number
  is_correct: boolean
  correct_answer: string
  explanation: string
}

export type QuizState = 'idle' | 'in_progress' | 'submitted'

export interface QuizQuestionsResponse {
  success: boolean
  data: { questions: QuizQuestion[] }
}

export interface QuizSubmitResponse {
  success: boolean
  data: QuizResult
}

// =====================
// Progress
// =====================

export interface ChapterProgress {
  chapter_id: number
  status: 'not_started' | 'in_progress' | 'completed'
  completed_at: string | null
}

export interface QuizScore {
  chapter_id: number
  chapter_title: string
  score: number
  max_score: number
  percentage: number
  passed: boolean
  attempted_at: string
}

export interface ProgressSummary {
  total_chapters: number
  completed_chapters: number
  completion_percentage: number
  chapters: ChapterProgress[]
  quiz_scores: QuizScore[]
  current_streak: number
}

export interface ProgressResponse {
  success: boolean
  data: ProgressSummary
}

// =====================
// Search
// =====================

export interface SearchResult {
  chapter_id: number
  chapter_title: string
  snippet: string
  relevance: number
}

export interface SearchResponse {
  success: boolean
  data: { results: SearchResult[]; query: string }
}

// =====================
// Hybrid / Pro Features
// =====================

export interface LearningPathStep {
  step: number
  action: 'review' | 'learn' | 'practice' | 'skip'
  chapter_id: number
  chapter_title: string
  reason: string
  estimated_minutes: number
  priority: 'high' | 'medium' | 'low'
}

export interface LearningPath {
  id: number
  generated_at: string
  recommended_path: LearningPathStep[]
  reasoning: string
  estimated_completion_days: number
  key_focus_areas: string[]
  encouragement: string
  tokens_used: number
  cost_usd: number
  is_active: boolean
}

export interface GeneratePathRequest {
  include_reasoning: boolean
}

export interface LearningPathResponse {
  success: boolean
  data: LearningPath & { id: number; cost_usd: number }
}

export interface OpenQuestion {
  id: number
  chapter_id: number
  question_text: string
  max_points: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
}

export interface AssessmentSubmission {
  answer: string
}

export interface AssessmentResult {
  id: number
  score: number
  max_score: number
  percentage: number
  passed: boolean
  strengths: string[]
  improvements: string[]
  missing_concepts: string[]
  detailed_feedback: string
  model_answer_hint: string
  cost_usd: number
}

export interface QuestionsResponse {
  success: boolean
  data: { questions: OpenQuestion[] }
}

export interface AssessmentResponse {
  success: boolean
  data: AssessmentResult
}

export interface UsageStats {
  requests_today: number
  tokens_this_month: number
  cost_this_month: number
  monthly_limit_usd: number
  remaining_usd: number
}

export interface UsageResponse {
  success: boolean
  data: UsageStats
}

// =====================
// Admin
// =====================

export interface FeatureCostSummary {
  feature: string
  requests: number
  tokens: number
  cost_usd: number
}

export interface UserCostSummary {
  user_id: number
  requests: number
  tokens: number
  cost_usd: number
}

export interface DailyCostSummary {
  date: string
  requests: number
  tokens: number
  cost_usd: number
}

export interface AdminCostSummary {
  total_requests: number
  total_tokens: number
  total_cost_usd: number
  by_feature: FeatureCostSummary[]
  by_user: UserCostSummary[]
  by_day: DailyCostSummary[]
}

export interface AdminCostResponse {
  success: boolean
  data: AdminCostSummary
}

export interface SetTierResponse {
  success: boolean
  message: string
  data: { id: number; email: string; tier: string }
}

// =====================
// Chat
// =====================

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ToolCall {
  id: string
  type: 'function'
  function: { name: string; arguments: string }
}

export interface ChatRequest {
  messages: ChatMessage[]
  tools?: ToolDefinition[]
}

export interface ToolDefinition {
  type: 'function'
  function: {
    name: string
    description: string
    parameters: Record<string, unknown>
  }
}

export interface ChatResponse {
  id: string
  choices: Array<{
    message: {
      role: string
      content: string | null
      tool_calls?: ToolCall[]
    }
    finish_reason: string
  }>
}

// =====================
// Generic API wrapper
// =====================

export interface ApiResponse<T> {
  success: boolean
  data: T | null
  message: string | null
}

export interface ApiError {
  detail: string | Record<string, unknown>
}

// =====================
// Zustand store shapes
// =====================

export interface AuthStore {
  user: User | null
  token: string | null
  hydrated: boolean
  setAuth: (user: User, token: string) => void
  clearAuth: () => void
  initFromStorage: () => void
}

export interface UIStore {
  sidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  chatOpen: boolean
  toggleChat: () => void
  setChatOpen: (open: boolean) => void
}
