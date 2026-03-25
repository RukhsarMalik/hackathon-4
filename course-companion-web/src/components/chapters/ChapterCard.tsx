'use client'

import Link from 'next/link'
import { Clock, CheckCircle, Lock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils/cn'
import type { ChapterListItem } from '@/types'

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-blue-100 text-blue-700',
  advanced: 'bg-purple-100 text-purple-700',
}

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
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'text-xs font-medium px-2 py-0.5 rounded-full capitalize',
                DIFFICULTY_COLORS[chapter.difficulty] || 'bg-slate-100 text-slate-600'
              )}
            >
              {chapter.difficulty}
            </span>
            {chapter.tier_required !== 'free' && (
              <Badge variant="outline" className="text-xs capitalize">
                {chapter.tier_required}+
              </Badge>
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
