import { CheckCircle, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { QuizResult } from '@/types'

interface QuizResultsProps {
  result: QuizResult
}

export function QuizResults({ result }: QuizResultsProps) {
  const percentage = Math.round((result.correct_count / result.total_questions) * 100)

  return (
    <div className="space-y-6">
      <div className="text-center py-6">
        <div className={`text-5xl font-bold mb-2 ${result.passed ? 'text-green-600' : 'text-red-500'}`}>
          {result.correct_count}/{result.total_questions}
        </div>
        <Badge
          variant={result.passed ? 'default' : 'destructive'}
          className={`text-sm px-3 py-1 ${result.passed ? 'bg-green-600' : ''}`}
        >
          {result.passed ? '✓ Passed' : '✗ Failed'}
        </Badge>
        <p className="text-sm text-muted-foreground mt-3">{percentage}% correct</p>
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-slate-900">Question breakdown</h3>
        {result.results.map((fb, i) => (
          <div
            key={fb.question_id}
            className={`rounded-lg border p-4 ${fb.is_correct ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}
          >
            <div className="flex items-center gap-2 mb-2">
              {fb.is_correct ? (
                <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 text-red-500 shrink-0" />
              )}
              <span className="text-sm font-medium">Question {i + 1}</span>
            </div>
            {!fb.is_correct && (
              <div className="text-sm space-y-1 ml-6">
                <div>
                  <span className="text-muted-foreground">Correct answer: </span>
                  <span className="text-green-600 font-medium">{fb.correct_answer}</span>
                </div>
                {fb.explanation && (
                  <div>
                    <span className="text-muted-foreground">Explanation: </span>
                    <span className="text-slate-700">{fb.explanation}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
