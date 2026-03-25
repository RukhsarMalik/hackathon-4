'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CodeBlock } from './CodeBlock'
import { useNavigation } from '@/lib/hooks/useChapters'
import { useUpdateProgress } from '@/lib/hooks/useProgress'
import type { Chapter } from '@/types'

interface ChapterReaderProps {
  chapter: Chapter
}

export function ChapterReader({ chapter }: ChapterReaderProps) {
  const router = useRouter()
  const { next, prev } = useNavigation(chapter.id)
  const updateProgress = useUpdateProgress()

  useEffect(() => {
    updateProgress.mutate({ chapterId: chapter.id, status: 'in_progress' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.id])

  return (
    <div className="max-w-3xl mx-auto">
      <div className="prose prose-slate max-w-none">
        <ReactMarkdown
          components={{
            code({ className, children, ...props }) {
              const isBlock = className?.startsWith('language-')
              if (isBlock) {
                return <CodeBlock className={className}>{String(children)}</CodeBlock>
              }
              return (
                <code className="bg-slate-100 text-slate-800 rounded px-1 py-0.5 text-sm font-mono" {...props}>
                  {children}
                </code>
              )
            },
          }}
        >
          {chapter.content}
        </ReactMarkdown>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-10 pt-6 border-t">
        <Button
          variant="outline"
          onClick={() => prev?.chapter_id && router.push(`/chapters/${prev.chapter_id}`)}
          disabled={!prev?.chapter_id}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          {prev?.chapter_title || 'Previous'}
        </Button>
        <Button
          variant="outline"
          onClick={() => next?.chapter_id && router.push(`/chapters/${next.chapter_id}`)}
          disabled={!next?.chapter_id}
        >
          {next?.chapter_title || 'Next'}
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  )
}
