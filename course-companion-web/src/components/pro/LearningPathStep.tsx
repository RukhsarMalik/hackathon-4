import { Badge } from '@/components/ui/badge'
import { Clock } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { LearningPathStep as Step } from '@/types'

const ACTION_CONFIG = {
  review: { label: 'Review', color: 'bg-blue-100 text-blue-700' },
  learn: { label: 'Learn', color: 'bg-green-100 text-green-700' },
  practice: { label: 'Practice', color: 'bg-purple-100 text-purple-700' },
  skip: { label: 'Skip', color: 'bg-slate-100 text-slate-500' },
}

const PRIORITY_BORDER: Record<string, string> = {
  high: 'border-l-red-400',
  medium: 'border-l-yellow-400',
  low: 'border-l-green-400',
}

interface LearningPathStepProps {
  step: Step
}

export function LearningPathStep({ step }: LearningPathStepProps) {
  const action = ACTION_CONFIG[step.action] ?? ACTION_CONFIG.learn
  const borderColor = PRIORITY_BORDER[step.priority] ?? PRIORITY_BORDER.medium

  return (
    <div className={cn('border-l-4 pl-4 py-3 rounded-r-lg bg-white border', borderColor)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-muted-foreground">#{step.step}</span>
            <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full capitalize', action.color)}>
              {action.label}
            </span>
            <Badge variant="outline" className="text-xs capitalize">{step.priority} priority</Badge>
          </div>
          <p className="font-medium text-slate-900 text-sm">{step.chapter_title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{step.reason}</p>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
          <Clock className="h-3 w-3" />
          {step.estimated_minutes}m
        </div>
      </div>
    </div>
  )
}
