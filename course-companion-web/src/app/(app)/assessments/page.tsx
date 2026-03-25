'use client'

import { useRouter } from 'next/navigation'
import { ClipboardList } from 'lucide-react'
import { ProGate } from '@/components/pro/ProGate'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageSkeleton } from '@/components/shared/PageSkeleton'
import { useChapterList } from '@/lib/hooks/useChapters'

function AssessmentsContent() {
  const router = useRouter()
  const { chapters, isLoading } = useChapterList()

  if (isLoading) return <PageSkeleton />

  if (chapters.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No chapters available"
        description="Chapters will appear here once they are added."
      />
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">AI Assessments</h1>
      <p className="text-muted-foreground mb-6">
        Select a chapter to take an AI-graded open-ended assessment.
        Your answer will be evaluated by GPT-4 with detailed feedback.
      </p>
      <div className="space-y-3">
        {chapters.map((ch) => (
          <Card
            key={ch.id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => router.push(`/assessments/${ch.id}`)}
          >
            <CardHeader className="py-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-medium">{ch.title}</CardTitle>
                <Badge variant="outline" className="capitalize text-xs">{ch.difficulty}</Badge>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default function AssessmentsPage() {
  return (
    <ProGate>
      <AssessmentsContent />
    </ProGate>
  )
}
