'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CodeBlock } from './CodeBlock'
import { useNavigation } from '@/lib/hooks/useChapters'
import { useAuthStore } from '@/lib/store/authStore'
import { logStudySession } from '@/lib/api/progress'
import type { Chapter } from '@/types'

interface ChapterReaderProps {
  chapter: Chapter
}

export function ChapterReader({ chapter }: ChapterReaderProps) {
  const router = useRouter()
  const { next, prev } = useNavigation(chapter.id)
  const user = useAuthStore((s) => s.user)
  const startTime = useRef(Date.now())
  const logged = useRef(false)

  function maybeLog() {
    if (!user?.id || logged.current) return
    const minutes = Math.max(1, Math.floor((Date.now() - startTime.current) / 60000))
    logged.current = true
    logStudySession(user.id, minutes, chapter.id).catch(() => {})
  }

  useEffect(() => {
    startTime.current = Date.now()
    logged.current = false

    // Fire on tab hide / page close (most reliable)
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') maybeLog()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    // Also fire on component unmount (navigation within app)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      maybeLog()
    }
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
          {chapter.content_markdown ?? ''}
        </ReactMarkdown>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-10 pt-6 border-t">
        <Button
          variant="outline"
          onClick={() => prev?.id && router.push(`/chapters/${prev.id}`)}
          disabled={!prev?.id}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          {prev?.title || 'Previous'}
        </Button>
        <Button
          variant="outline"
          onClick={() => next?.id && router.push(`/chapters/${next.id}`)}
          disabled={!next?.id}
        >
          {next?.title || 'Next'}
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  )
}
