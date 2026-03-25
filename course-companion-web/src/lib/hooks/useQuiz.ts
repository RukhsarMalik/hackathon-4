'use client'

import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getQuizQuestions, submitQuiz } from '@/lib/api/quizzes'
import type { QuizResult, QuizState } from '@/types'

export function useQuizQuestions(chapterId: number) {
  return useQuery({
    queryKey: ['quiz', chapterId],
    queryFn: () => getQuizQuestions(chapterId),
    enabled: !!chapterId,
  })
}

export function useQuizState(chapterId: number) {
  const [state, setState] = useState<QuizState>('idle')
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [result, setResult] = useState<QuizResult | null>(null)

  const submitMutation = useMutation({
    mutationFn: () => submitQuiz(chapterId, { answers }),
    onSuccess: (data) => {
      setResult(data.data)
      setState('submitted')
    },
  })

  function setAnswer(questionId: number, answer: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }))
  }

  function startQuiz() {
    setState('in_progress')
  }

  function retake() {
    setAnswers({})
    setResult(null)
    setState('in_progress')
  }

  return {
    state,
    answers,
    result,
    startQuiz,
    setAnswer,
    retake,
    submit: submitMutation.mutate,
    isSubmitting: submitMutation.isPending,
    submitError: submitMutation.error,
  }
}
