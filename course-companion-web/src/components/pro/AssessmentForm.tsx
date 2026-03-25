'use client'

import { useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils/cn'

interface AssessmentFormProps {
  onSubmit: (answer: string) => void
  isSubmitting: boolean
}

const MIN_CHARS = 50
const MAX_CHARS = 2000

export function AssessmentForm({ onSubmit, isSubmitting }: AssessmentFormProps) {
  const [answer, setAnswer] = useState('')
  const charCount = answer.length
  const isValid = charCount >= MIN_CHARS && charCount <= MAX_CHARS

  return (
    <div className="space-y-3">
      <Textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Write your answer here (50–2000 characters)..."
        rows={8}
        disabled={isSubmitting}
        className="resize-none"
      />
      <div className="flex items-center justify-between">
        <span
          className={cn(
            'text-xs',
            charCount < MIN_CHARS && charCount > 0 ? 'text-amber-600' :
            charCount > MAX_CHARS ? 'text-destructive' :
            'text-muted-foreground'
          )}
        >
          {charCount}/{MAX_CHARS} characters
          {charCount < MIN_CHARS && charCount > 0 && ` (need ${MIN_CHARS - charCount} more)`}
        </span>
        <p className="text-xs text-muted-foreground">~$0.014 in AI credits</p>
      </div>
      <Button
        onClick={() => onSubmit(answer)}
        disabled={!isValid || isSubmitting}
        className="w-full"
      >
        {isSubmitting ? 'Grading…' : 'Submit for AI Grading'}
      </Button>
    </div>
  )
}
