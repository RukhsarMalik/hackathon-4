'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getProgress, updateProgress } from '@/lib/api/progress'

export function useProgress() {
  return useQuery({
    queryKey: ['progress'],
    queryFn: getProgress,
  })
}

export function useUpdateProgress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      chapterId,
      status,
    }: {
      chapterId: number
      status: 'not_started' | 'in_progress' | 'completed'
    }) => updateProgress(chapterId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['progress'] })
    },
  })
}
