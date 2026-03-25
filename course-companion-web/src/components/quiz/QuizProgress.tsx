import { Progress } from '@/components/ui/progress'

interface QuizProgressProps {
  current: number
  total: number
  answered: number
}

export function QuizProgress({ current, total, answered }: QuizProgressProps) {
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          Question {current} of {total}
        </span>
        <span className="font-medium">{answered}/{total} answered</span>
      </div>
      <Progress value={pct} className="h-2" />
    </div>
  )
}
