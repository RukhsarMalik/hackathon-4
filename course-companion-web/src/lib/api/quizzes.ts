import { apiGet, apiPost } from './client'
import type { QuizQuestionsResponse, QuizSubmission, QuizSubmitResponse } from '@/types'

export async function getQuizQuestions(chapterId: number): Promise<QuizQuestionsResponse> {
  return apiGet<QuizQuestionsResponse>(`/quizzes/${chapterId}`)
}

export async function submitQuiz(
  chapterId: number,
  submission: QuizSubmission
): Promise<QuizSubmitResponse> {
  return apiPost<QuizSubmitResponse>(`/quizzes/${chapterId}/submit`, submission)
}
