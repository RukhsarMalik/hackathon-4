'use client'

import { useQuery } from '@tanstack/react-query'
import { getChapter, getChapters, getNextChapter, getPrevChapter } from '@/lib/api/chapters'
import { getProgress } from '@/lib/api/progress'
import type { ChapterListItem } from '@/types'

export function useChapterList() {
  const chaptersQuery = useQuery({
    queryKey: ['chapters'],
    queryFn: getChapters,
  })

  const progressQuery = useQuery({
    queryKey: ['progress'],
    queryFn: getProgress,
  })

  const chapters: ChapterListItem[] = (chaptersQuery.data?.data?.chapters || []).map((ch) => {
    const chapterProgress = progressQuery.data?.data?.chapters?.find(
      (p) => p.chapter_id === ch.id
    )
    return {
      ...ch,
      is_completed: chapterProgress?.status === 'completed',
    }
  })

  return {
    chapters,
    isLoading: chaptersQuery.isLoading || progressQuery.isLoading,
    isError: chaptersQuery.isError,
    error: chaptersQuery.error,
  }
}

export function useChapter(id: number) {
  return useQuery({
    queryKey: ['chapter', id],
    queryFn: () => getChapter(id),
    enabled: !!id,
  })
}

export function useNavigation(id: number) {
  const nextQuery = useQuery({
    queryKey: ['nav', 'next', id],
    queryFn: () => getNextChapter(id),
    enabled: !!id,
  })

  const prevQuery = useQuery({
    queryKey: ['nav', 'prev', id],
    queryFn: () => getPrevChapter(id),
    enabled: !!id,
  })

  return {
    next: nextQuery.data?.data ?? null,
    prev: prevQuery.data?.data ?? null,
  }
}
