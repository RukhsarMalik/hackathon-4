'use client'

import { BarChart2, BookOpen, Flame, Clock } from 'lucide-react'
import { StatCard } from '@/components/progress/StatCard'
import { ProgressChart } from '@/components/progress/ProgressChart'
import { PageSkeleton } from '@/components/shared/PageSkeleton'
import { EmptyState } from '@/components/shared/EmptyState'
import { useProgressStats } from '@/lib/hooks/useProgress'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function ProgressPage() {
  const { data, isLoading } = useProgressStats()

  if (isLoading) return <PageSkeleton />

  const stats = data?.data
  if (!stats) {
    return (
      <EmptyState
        icon={BarChart2}
        title="No progress yet"
        description="Start your first chapter to begin tracking progress."
        action={{ label: 'Browse chapters', onClick: () => { window.location.href = '/chapters' } }}
      />
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Progress</h1>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard icon={BookOpen} label="Chapters completed" value={`${stats.chapters_completed}/${stats.total_accessible_chapters}`} />
        <StatCard icon={BarChart2} label="Completion" value={`${Math.round(stats.completion_percentage)}%`} />
        <StatCard icon={Flame} label="Current streak" value={`${stats.current_streak} days`} />
        <StatCard icon={Clock} label="Study time" value={`${stats.total_study_time_minutes}m`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overall completion</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center">
          <ProgressChart percentage={stats.completion_percentage} />
        </CardContent>
      </Card>
    </div>
  )
}
