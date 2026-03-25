import { apiGet, apiPost } from './client'
import type { QuizQuestionsResponse, QuizSubmission, QuizSubmitResponse } from '@/types'

export async function getQuizQuestions(chapterId: number): Promise<QuizQuestionsResponse> {
  return apiGet<QuizQuestionsResponse>(`/quizzes/${chapterId}`)
}

export async function submitQuiz(
  chapterId: number,
  submission: QuizSubmission
): Promise<QuizSubmitResponse> {
  const payload = {
    answers: Object.entries(submission.answers).map(([question_id, answer]) => ({
      question_id: Number(question_id),
      answer,
    })),
  }
  return apiPost<QuizSubmitResponse>(`/quizzes/${chapterId}/submit`, payload)
}
