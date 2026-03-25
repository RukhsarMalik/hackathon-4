'use client'

import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/cn'
import type { QuizQuestion as QuizQuestionType } from '@/types'

interface QuizQuestionProps {
  question: QuizQuestionType
  answer: string
  onChange: (questionId: number, answer: string) => void
  disabled?: boolean
}

export function QuizQuestion({ question, answer, onChange, disabled }: QuizQuestionProps) {
  return (
    <div className="space-y-3">
      <p className="font-medium text-slate-900 leading-relaxed">{question.question_text}</p>
      <div className="text-xs text-muted-foreground">{question.points} pt{question.points !== 1 ? 's' : ''}</div>

      {question.question_type === 'multiple_choice' ? (
        <div className="space-y-2">
          {question.options.map((opt, i) => (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onChange(question.id, opt)}
              className={cn(
                'w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors',
                answer === opt
                  ? 'border-primary bg-primary/5 font-medium'
                  : 'border-border hover:border-primary/50 hover:bg-slate-50'
              )}
            >
              <span className="font-mono text-xs mr-2 text-muted-foreground">
                {String.fromCharCode(65 + i)}.
              </span>
              {opt}
            </button>
          ))}
        </div>
      ) : (
        <Input
          value={answer}
          onChange={(e) => onChange(question.id, e.target.value)}
          placeholder="Type your answer..."
          disabled={disabled}
          className="text-sm"
        />
      )}
    </div>
  )
}
