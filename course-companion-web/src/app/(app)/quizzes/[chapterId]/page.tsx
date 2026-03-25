'use client'

import { useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { QuizQuestion } from '@/components/quiz/QuizQuestion'
import { QuizProgress } from '@/components/quiz/QuizProgress'
import { QuizResults } from '@/components/quiz/QuizResults'
import { PageSkeleton } from '@/components/shared/PageSkeleton'
import { useQuizQuestions, useQuizState } from '@/lib/hooks/useQuiz'
import { useUpdateProgress } from '@/lib/hooks/useProgress'

export default function QuizPage() {
  const { chapterId } = useParams<{ chapterId: string }>()
  const id = Number(chapterId)
  const router = useRouter()
  const { data, isLoading } = useQuizQuestions(id)
  const { state, answers, result, startQuiz, setAnswer, retake, submit, isSubmitting } = useQuizState(id)
  const updateProgress = useUpdateProgress()

  const questions = data?.data?.questions ?? []
  const answeredCount = Object.keys(answers).length
  const allAnswered = questions.length > 0 && answeredCount === questions.length

  useEffect(() => {
    if (result?.passed) {
      updateProgress.mutate({ chapterId: id, status: 'completed' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.passed])

  if (isLoading) return <PageSkeleton />

  if (state === 'idle') {
    return (
      <div className="max-w-lg mx-auto py-12 text-center">
        <h1 className="text-2xl font-bold mb-2">Chapter Quiz</h1>
        <p className="text-muted-foreground mb-6">
          {questions.length} question{questions.length !== 1 ? 's' : ''} — test your understanding
        </p>
        <Button size="lg" onClick={startQuiz}>Start Quiz</Button>
      </div>
    )
  }

  if (state === 'submitted' && result) {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Quiz Results</h1>
        <QuizResults result={result} />
        <div className="flex gap-3 mt-6">
          <Button variant="outline" onClick={() => router.push(`/chapters/${chapterId}`)}>
            Back to chapter
          </Button>
          <Button variant="outline" onClick={retake}>Retake quiz</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Chapter Quiz</h1>
      <QuizProgress current={1} total={questions.length} answered={answeredCount} />

      <div className="mt-6 space-y-6">
        {questions.map((q) => (
          <Card key={q.id}>
            <CardContent className="pt-6">
              <QuizQuestion
                question={q}
                answer={answers[q.id] ?? ''}
                onChange={setAnswer}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 flex justify-end">
        <Button
          size="lg"
          onClick={() => submit()}
          disabled={!allAnswered || isSubmitting}
        >
          {isSubmitting ? 'Submitting…' : 'Submit Quiz'}
        </Button>
      </div>
    </div>
  )
}
