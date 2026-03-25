'use client'

import { BarChart2, BookOpen, Flame } from 'lucide-react'
import { StatCard } from '@/components/progress/StatCard'
import { ProgressChart } from '@/components/progress/ProgressChart'
import { ScoreHistory } from '@/components/progress/ScoreHistory'
import { PageSkeleton } from '@/components/shared/PageSkeleton'
import { EmptyState } from '@/components/shared/EmptyState'
import { useProgress } from '@/lib/hooks/useProgress'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function ProgressPage() {
  const { data, isLoading } = useProgress()

  if (isLoading) return <PageSkeleton />

  const summary = data?.data
  if (!summary || summary.completed_chapters === 0) {
    return (
      <EmptyState
        icon={BarChart2}
        title="No progress yet"
        description="Start your first chapter to begin tracking progress."
        action={{ label: 'Browse chapters', onClick: () => { window.location.href = '/chapters' } }}
      />
    )
  }

  const avgScore = summary.quiz_scores.length > 0
    ? Math.round(summary.quiz_scores.reduce((sum, s) => sum + s.percentage, 0) / summary.quiz_scores.length)
    : 0

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Progress</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={BookOpen} label="Chapters completed" value={`${summary.completed_chapters}/${summary.total_chapters}`} />
        <StatCard icon={BarChart2} label="Average quiz score" value={`${avgScore}%`} />
        <StatCard icon={Flame} label="Current streak" value={`${summary.current_streak} days`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Overall completion</CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressChart percentage={summary.completion_percentage} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quiz performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ScoreHistory scores={summary.quiz_scores} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
