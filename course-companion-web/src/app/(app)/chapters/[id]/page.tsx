'use client'

import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ClipboardList, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ChapterReader } from '@/components/chapters/ChapterReader'
import { PageSkeleton } from '@/components/shared/PageSkeleton'
import { useChapter } from '@/lib/hooks/useChapters'

export default function ChapterPage() {
  const { id } = useParams<{ id: string }>()
  const chapterId = Number(id)
  const router = useRouter()
  const { data, isLoading, isError, error } = useChapter(chapterId)

  if (isLoading) return <PageSkeleton />

  if (isError) {
    const status = (error as { status?: number })?.status
    if (status === 403) {
      return (
        <div className="max-w-lg mx-auto text-center py-16">
          <h2 className="text-xl font-bold mb-2">Upgrade required</h2>
          <p className="text-muted-foreground mb-6">This chapter requires a higher tier to access.</p>
          <Button asChild>
            <Link href="/pricing">View plans</Link>
          </Button>
        </div>
      )
    }
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <h2 className="text-xl font-bold mb-2">Chapter not found</h2>
        <Button variant="outline" onClick={() => router.push('/chapters')}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to chapters
        </Button>
      </div>
    )
  }

  const chapter = data?.data
  if (!chapter) return null

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={() => router.push('/chapters')}>
          <ArrowLeft className="h-4 w-4 mr-1" /> All chapters
        </Button>
        <Button asChild variant="outline">
          <Link href={`/quizzes/${chapter.id}`}>
            <ClipboardList className="h-4 w-4 mr-1" /> Take Quiz
          </Link>
        </Button>
      </div>
      <h1 className="text-3xl font-bold text-slate-900 mb-2">{chapter.title}</h1>
      <ChapterReader chapter={chapter} />
    </div>
  )
}
