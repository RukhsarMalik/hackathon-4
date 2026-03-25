'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getProgress, getProgressStats, updateProgress } from '@/lib/api/progress'
import { useAuthStore } from '@/lib/store/authStore'

export function useProgress() {
  const user = useAuthStore((s) => s.user)
  return useQuery({
    queryKey: ['progress', user?.id],
    queryFn: () => getProgress(user!.id),
    enabled: !!user?.id,
  })
}

export function useProgressStats() {
  const user = useAuthStore((s) => s.user)
  return useQuery({
    queryKey: ['progress-stats', user?.id],
    queryFn: () => getProgressStats(user!.id),
    enabled: !!user?.id,
  })
}

export function useUpdateProgress() {
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  return useMutation({
    mutationFn: ({
      chapterId,
      isCompleted,
    }: {
      chapterId: number
      isCompleted: boolean
    }) => updateProgress(user!.id, chapterId, isCompleted),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['progress'] })
    },
  })
}
