'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { CheckCircle, XCircle, ArrowLeft } from 'lucide-react'
import { ProGate } from '@/components/pro/ProGate'
import { AssessmentForm } from '@/components/pro/AssessmentForm'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageSkeleton } from '@/components/shared/PageSkeleton'
import { useAssessmentQuestions, useSubmitAssessment } from '@/lib/hooks/useHybrid'
import { formatCurrency } from '@/lib/utils/format'
import type { AssessmentResult, OpenQuestion } from '@/types'

interface QuestionViewProps {
  question: OpenQuestion
  chapterId: number
  onNext: () => void
  hasNext: boolean
}

function AssessmentQuestionView({ question, onNext, hasNext }: QuestionViewProps) {
  const [result, setResult] = useState<AssessmentResult | null>(null)
  const submitMutation = useSubmitAssessment(question.id)

  async function handleSubmit(answer: string) {
    try {
      const res = await submitMutation.mutateAsync({ answer })
      setResult(res.data)
    } catch {
      // error handled by mutation.isError
    }
  }

  if (result) {
    return (
      <div className="space-y-4">
        <div className="text-center py-4">
          <div className={`text-4xl font-bold mb-2 ${result.passed ? 'text-green-600' : 'text-red-500'}`}>
            {result.score}/{result.max_score}
          </div>
          <Badge variant={result.passed ? 'success' : 'destructive'}>
            {result.passed ? '✓ Passed' : '✗ Needs improvement'}
          </Badge>
          <p className="text-xs text-muted-foreground mt-2">Cost: {formatCurrency(result.cost_usd)}</p>
        </div>

        {result.strengths.length > 0 && (
          <Card className="bg-green-50 border-green-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-1 text-sm text-green-800">
                {result.strengths.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </CardContent>
          </Card>
        )}

        {result.improvements.length > 0 && (
          <Card className="bg-amber-50 border-amber-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <XCircle className="h-4 w-4 text-amber-600" />Areas to improve
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-1 text-sm text-amber-800">
                {result.improvements.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Detailed feedback</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-slate-700">{result.detailed_feedback}</p>
            {result.model_answer_hint && (
              <p className="text-xs text-muted-foreground mt-3 italic">Hint: {result.model_answer_hint}</p>
            )}
          </CardContent>
        </Card>

        {result.missing_concepts.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Missing concepts:</p>
            <div className="flex flex-wrap gap-2">
              {result.missing_concepts.map((c) => <Badge key={c} variant="outline">{c}</Badge>)}
            </div>
          </div>
        )}

        {hasNext && (
          <Button onClick={onNext} className="w-full">Next question</Button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Badge variant="outline" className="capitalize">{question.difficulty}</Badge>
        <span>{question.max_points} points</span>
      </div>
      <p className="text-lg font-medium leading-relaxed text-slate-900">{question.question_text}</p>
      <AssessmentForm onSubmit={handleSubmit} isSubmitting={submitMutation.isPending} />
      {submitMutation.isError && (
        <p className="text-sm text-destructive">Failed to submit. Please try again.</p>
      )}
    </div>
  )
}

function AssessmentPageContent() {
  const { chapterId } = useParams<{ chapterId: string }>()
  const router = useRouter()
  const id = Number(chapterId)
  const [questionIndex, setQuestionIndex] = useState(0)
  const { data, isLoading } = useAssessmentQuestions(id)

  if (isLoading) return <PageSkeleton />

  const questions = Array.isArray(data?.data) ? data.data : (data?.data?.questions ?? [])
  if (questions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">No questions available for this chapter yet.</p>
        <Button variant="outline" onClick={() => router.push('/assessments')}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
      </div>
    )
  }

  const currentQuestion = questions[questionIndex]

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.push('/assessments')}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Assessments
        </Button>
        <h1 className="text-xl font-bold">Chapter Assessment</h1>
        <span className="text-sm text-muted-foreground ml-auto">
          {questionIndex + 1}/{questions.length}
        </span>
      </div>
      <AssessmentQuestionView
        question={currentQuestion}
        chapterId={id}
        onNext={() => setQuestionIndex((i) => i + 1)}
        hasNext={questionIndex < questions.length - 1}
      />
    </div>
  )
}

export default function AssessmentChapterPage() {
  return (
    <ProGate>
      <AssessmentPageContent />
    </ProGate>
  )
}
