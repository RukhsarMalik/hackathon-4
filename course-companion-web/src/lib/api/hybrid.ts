import { apiDelete, apiGet, apiPost } from './client'
import type {
  AssessmentResponse,
  AssessmentSubmission,
  GeneratePathRequest,
  LearningPathResponse,
  QuestionsResponse,
  UsageResponse,
} from '@/types'

// Learning Path
export async function generateLearningPath(
  data: GeneratePathRequest
): Promise<LearningPathResponse> {
  return apiPost<LearningPathResponse>('/hybrid/learning-path/generate', data)
}

export async function getCurrentLearningPath(): Promise<LearningPathResponse> {
  return apiGet<LearningPathResponse>('/hybrid/learning-path/current')
}

export async function getLearningPathHistory(): Promise<{ success: boolean; data: LearningPathResponse['data'][] }> {
  return apiGet('/hybrid/learning-path/history')
}

export async function deleteLearningPath(id: number): Promise<{ success: boolean; message: string }> {
  return apiDelete(`/hybrid/learning-path/${id}`)
}

// Assessments
export async function getAssessmentQuestions(chapterId: number): Promise<QuestionsResponse> {
  return apiGet<QuestionsResponse>(`/hybrid/assessments/${chapterId}/questions`)
}

export async function submitAssessment(
  questionId: number,
  data: AssessmentSubmission
): Promise<AssessmentResponse> {
  return apiPost<AssessmentResponse>(`/hybrid/assessments/${questionId}/submit`, data)
}

export async function getMyAttempts(): Promise<{ success: boolean; data: AssessmentResponse['data'][] }> {
  return apiGet('/hybrid/assessments/attempts/my')
}

// Usage
export async function getMyUsage(): Promise<UsageResponse> {
  return apiGet<UsageResponse>('/hybrid/my-usage')
}
