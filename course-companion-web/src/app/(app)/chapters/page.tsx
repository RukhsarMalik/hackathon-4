'use client'

import { BookOpen } from 'lucide-react'
import { ChapterCard } from '@/components/chapters/ChapterCard'
import { PageSkeleton } from '@/components/shared/PageSkeleton'
import { EmptyState } from '@/components/shared/EmptyState'
import { useChapterList } from '@/lib/hooks/useChapters'

export default function ChaptersPage() {
  const { chapters, isLoading, isError } = useChapterList()

  if (isLoading) return <PageSkeleton />

  if (isError) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Failed to load chapters"
        description="There was a problem fetching the chapters. Please try again."
      />
    )
  }

  if (chapters.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No chapters yet"
        description="Check back soon — new content is on the way!"
      />
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Chapters</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {chapters.map((chapter) => (
          <ChapterCard key={chapter.id} chapter={chapter} />
        ))}
      </div>
    </div>
  )
}
