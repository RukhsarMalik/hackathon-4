'use client'

import { ProGate } from '@/components/pro/ProGate'
import { LearningPathStep } from '@/components/pro/LearningPathStep'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageSkeleton } from '@/components/shared/PageSkeleton'
import { useLearningPath, useGeneratePath, useDeletePath } from '@/lib/hooks/useHybrid'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import { Brain, RefreshCw, Trash2 } from 'lucide-react'

function LearningPathContent() {
  const { data: pathData, isLoading } = useLearningPath()
  const generateMutation = useGeneratePath()
  const deleteMutation = useDeletePath()

  if (isLoading) return <PageSkeleton />

  const path = pathData?.data

  const highPriority = path?.recommended_path?.filter((s) => s.priority === 'high') ?? []
  const medPriority = path?.recommended_path?.filter((s) => s.priority === 'medium') ?? []
  const lowPriority = path?.recommended_path?.filter((s) => s.priority === 'low') ?? []

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">AI Learning Path</h1>
        </div>
        {path && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => generateMutation.mutate({ include_reasoning: true })}
              disabled={generateMutation.isPending}
            >
              <RefreshCw className="h-4 w-4 mr-1" /> Regenerate
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => deleteMutation.mutate(path.id)}
              disabled={deleteMutation.isPending}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {!path && !generateMutation.isPending && (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-6">
            Generate a personalised learning path based on your progress and quiz performance.
          </p>
          <Button
            size="lg"
            onClick={() => generateMutation.mutate({ include_reasoning: true })}
          >
            <Brain className="h-4 w-4 mr-2" /> Generate My Path
          </Button>
        </div>
      )}

      {generateMutation.isPending && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4" />
          <p className="font-medium">AI is analysing your progress…</p>
          <p className="text-sm text-muted-foreground mt-1">This may take up to 15 seconds</p>
        </div>
      )}

      {generateMutation.isError && (
        <p className="text-sm text-destructive text-center">Failed to generate path. Please try again.</p>
      )}

      {path && (
        <>
          <Card className="bg-slate-50">
            <CardContent className="pt-4 pb-4">
              <p className="text-sm text-slate-700">{path.reasoning}</p>
              <p className="text-sm text-slate-600 mt-2 italic">{path.encouragement}</p>
              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <span>Generated {formatDate(path.generated_at)}</span>
                <span>~{path.estimated_completion_days} days</span>
                <span>Cost: {formatCurrency(path.cost_usd)}</span>
              </div>
            </CardContent>
          </Card>

          {highPriority.length > 0 && (
            <div>
              <h3 className="font-semibold text-red-600 mb-3 flex items-center gap-2">
                <Badge className="bg-red-100 text-red-700 border-red-200">High Priority</Badge>
                {highPriority.length} items
              </h3>
              <div className="space-y-3">
                {highPriority.map((s) => <LearningPathStep key={s.step} step={s} />)}
              </div>
            </div>
          )}

          {medPriority.length > 0 && (
            <div>
              <h3 className="font-semibold text-yellow-600 mb-3 flex items-center gap-2">
                <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Medium Priority</Badge>
                {medPriority.length} items
              </h3>
              <div className="space-y-3">
                {medPriority.map((s) => <LearningPathStep key={s.step} step={s} />)}
              </div>
            </div>
          )}

          {lowPriority.length > 0 && (
            <div>
              <h3 className="font-semibold text-green-600 mb-3 flex items-center gap-2">
                <Badge className="bg-green-100 text-green-700 border-green-200">Low Priority</Badge>
                {lowPriority.length} items
              </h3>
              <div className="space-y-3">
                {lowPriority.map((s) => <LearningPathStep key={s.step} step={s} />)}
              </div>
            </div>
          )}

          {path.key_focus_areas?.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Key focus areas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {path.key_focus_areas.map((area) => (
                    <Badge key={area} variant="secondary">{area}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}

export default function LearningPathPage() {
  return (
    <ProGate>
      <LearningPathContent />
    </ProGate>
  )
}
