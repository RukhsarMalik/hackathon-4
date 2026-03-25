import { apiGet, apiPut } from './client'
import type { ProgressResponse } from '@/types'

export async function getProgress(): Promise<ProgressResponse> {
  return apiGet<ProgressResponse>('/progress')
}

export async function updateProgress(
  chapterId: number,
  status: 'not_started' | 'in_progress' | 'completed'
): Promise<{ success: boolean; message: string }> {
  return apiPut(`/progress/${chapterId}`, { status })
}
