import { apiGet, apiPut, apiPost } from './client'
import type { ProgressResponse } from '@/types'

export async function getProgress(userId: number): Promise<ProgressResponse> {
  return apiGet<ProgressResponse>(`/progress/${userId}`)
}

export async function getProgressStats(userId: number): Promise<{
  success: boolean
  data: {
    completion_percentage: number
    chapters_completed: number
    total_accessible_chapters: number
    current_streak: number
    total_study_time_minutes: number
  }
}> {
  return apiGet(`/progress/${userId}/stats`)
}

export async function updateProgress(
  userId: number,
  chapterId: number,
  isCompleted: boolean
): Promise<{ success: boolean; message: string }> {
  return apiPut(`/progress/${userId}/chapters/${chapterId}`, { is_completed: isCompleted })
}

export async function logStudySession(
  userId: number,
  durationMinutes: number,
  chapterId?: number
): Promise<{ success: boolean }> {
  return apiPost(`/progress/${userId}/session`, {
    duration_minutes: durationMinutes,
    chapter_id: chapterId ?? null,
  })
}
