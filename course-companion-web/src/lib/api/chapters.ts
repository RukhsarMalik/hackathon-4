import { apiGet } from './client'
import type { ChapterResponse, ChaptersResponse, NavigationResponse } from '@/types'

export async function getChapters(): Promise<ChaptersResponse> {
  return apiGet<ChaptersResponse>('/chapters')
}

export async function getChapter(id: number): Promise<ChapterResponse> {
  return apiGet<ChapterResponse>(`/chapters/${id}`)
}

export async function getNextChapter(id: number): Promise<NavigationResponse> {
  return apiGet<NavigationResponse>(`/navigation/next/${id}`)
}

export async function getPrevChapter(id: number): Promise<NavigationResponse> {
  return apiGet<NavigationResponse>(`/navigation/prev/${id}`)
}
