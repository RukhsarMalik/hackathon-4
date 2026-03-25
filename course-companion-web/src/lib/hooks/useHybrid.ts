'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  generateLearningPath,
  getCurrentLearningPath,
  deleteLearningPath,
  getAssessmentQuestions,
  submitAssessment,
  getMyUsage,
} from '@/lib/api/hybrid'
import type { GeneratePathRequest, AssessmentSubmission } from '@/types'

export function useLearningPath() {
  return useQuery({
    queryKey: ['learning-path', 'current'],
    queryFn: getCurrentLearningPath,
    retry: false,
  })
}

export function useGeneratePath() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: GeneratePathRequest) => generateLearningPath(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learning-path'] })
    },
  })
}

export function useDeletePath() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteLearningPath(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learning-path'] })
    },
  })
}

export function useAssessmentQuestions(chapterId: number) {
  return useQuery({
    queryKey: ['assessment-questions', chapterId],
    queryFn: () => getAssessmentQuestions(chapterId),
    enabled: !!chapterId,
  })
}

export function useSubmitAssessment(questionId: number) {
  return useMutation({
    mutationFn: (data: AssessmentSubmission) => submitAssessment(questionId, data),
  })
}

export function useMyUsage() {
  return useQuery({
    queryKey: ['my-usage'],
    queryFn: getMyUsage,
  })
}
