'use client'

import Link from 'next/link'
import { Clock, CheckCircle, Lock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils/cn'
import type { ChapterListItem } from '@/types'

interface ChapterCardProps {
  chapter: ChapterListItem
}

export function ChapterCard({ chapter }: ChapterCardProps) {
  const locked = chapter.is_locked || false

  const content = (
    <Card
      className={cn(
        'transition-all hover:shadow-md',
        locked && 'opacity-60 cursor-not-allowed',
        !locked && 'cursor-pointer hover:-translate-y-0.5',
        chapter.is_completed && 'border-green-200 bg-green-50/30'
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{chapter.title}</CardTitle>
          {chapter.is_completed && <CheckCircle className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />}
          {locked && <Lock className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />}
        </div>
        {chapter.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{chapter.description}</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {!chapter.is_free && (
              <Badge variant="outline" className="text-xs">Pro</Badge>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {chapter.estimated_minutes}m
          </div>
        </div>
      </CardContent>
    </Card>
  )

  if (locked) return <div title="Upgrade to access">{content}</div>
  return <Link href={`/chapters/${chapter.id}`}>{content}</Link>
}
