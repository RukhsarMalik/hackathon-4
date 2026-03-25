import { CheckCircle, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { QuizResult } from '@/types'

interface QuizResultsProps {
  result: QuizResult
}

export function QuizResults({ result }: QuizResultsProps) {
  return (
    <div className="space-y-6">
      <div className="text-center py-6">
        <div className={`text-5xl font-bold mb-2 ${result.passed ? 'text-green-600' : 'text-red-500'}`}>
          {result.score}/{result.max_score}
        </div>
        <Badge variant={result.passed ? 'success' : 'destructive'} className="text-sm px-3 py-1">
          {result.passed ? '✓ Passed' : '✗ Failed'}
        </Badge>
        <div className="mt-3">
          <Progress value={result.percentage} className="h-3 max-w-xs mx-auto" />
          <p className="text-sm text-muted-foreground mt-1">{Math.round(result.percentage)}%</p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-slate-900">Question breakdown</h3>
        {result.feedback.map((fb, i) => (
          <div
            key={fb.question_id}
            className={`rounded-lg border p-4 ${fb.correct ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}
          >
            <div className="flex items-center gap-2 mb-2">
              {fb.correct ? (
                <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 text-red-500 shrink-0" />
              )}
              <span className="text-sm font-medium">Question {i + 1}</span>
            </div>
            {!fb.correct && (
              <div className="text-sm space-y-1 ml-6">
                <div>
                  <span className="text-muted-foreground">Your answer: </span>
                  <span className="text-red-600">{fb.student_answer || '(blank)'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Correct: </span>
                  <span className="text-green-600 font-medium">{fb.correct_answer}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
