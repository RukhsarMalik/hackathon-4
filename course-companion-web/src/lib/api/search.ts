import { apiGet } from './client'
import type { SearchResponse } from '@/types'

export async function searchChapters(query: string): Promise<SearchResponse> {
  return apiGet<SearchResponse>(`/search?q=${encodeURIComponent(query)}`)
}
