'use client'

import Link from 'next/link'
import { BookOpen, Brain, BarChart2, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ProgressChart } from '@/components/progress/ProgressChart'
import { StatCard } from '@/components/progress/StatCard'
import { useAuthStore } from '@/lib/store/authStore'
import { useProgress } from '@/lib/hooks/useProgress'
import { useChapterList } from '@/lib/hooks/useChapters'
import { getTierColor } from '@/lib/utils/tier'
import type { Tier } from '@/lib/utils/tier'

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const { data: progressData } = useProgress()
  const { chapters } = useChapterList()

  const summary = progressData?.data
  const inProgressChapter = chapters.find((c) => !c.is_completed)
  const lastScore = summary?.quiz_scores?.[summary.quiz_scores.length - 1]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.full_name?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">Keep up the momentum</p>
        </div>
        {user && (
          <Badge variant="outline" className={`capitalize text-sm ${getTierColor(user.tier as Tier)}`}>
            {user.tier} tier
          </Badge>
        )}
      </div>

      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            icon={BookOpen}
            label="Chapters done"
            value={`${summary.completed_chapters}/${summary.total_chapters}`}
          />
          <StatCard
            icon={BarChart2}
            label="Latest quiz"
            value={lastScore ? `${Math.round(lastScore.percentage)}%` : '—'}
          />
          <Card className="sm:col-span-1">
            <CardContent className="pt-4 flex items-center justify-center">
              <ProgressChart percentage={summary.completion_percentage} size="sm" />
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {inProgressChapter && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Continue learning</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">{inProgressChapter.title}</p>
              <Button asChild size="sm">
                <Link href={`/chapters/${inProgressChapter.id}`}>
                  Continue <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Quick links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              <Button asChild variant="outline" size="sm" className="justify-start">
                <Link href="/chapters"><BookOpen className="h-4 w-4 mr-2" /> All Chapters</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="justify-start">
                <Link href="/progress"><BarChart2 className="h-4 w-4 mr-2" /> My Progress</Link>
              </Button>
              {user?.tier === 'pro' && (
                <Button asChild variant="outline" size="sm" className="justify-start">
                  <Link href="/learning-path"><Brain className="h-4 w-4 mr-2" /> AI Learning Path</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
