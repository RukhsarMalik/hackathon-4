'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import type { QuizScore } from '@/types'
import { formatDate } from '@/lib/utils/format'

interface ScoreHistoryProps {
  scores: QuizScore[]
}

export function ScoreHistory({ scores }: ScoreHistoryProps) {
  if (scores.length === 0) {
    return <p className="text-sm text-muted-foreground text-center py-8">No quiz scores yet</p>
  }

  const timelineData = scores.map((s) => ({
    date: formatDate(s.attempted_at),
    score: Math.round(s.percentage),
  }))

  const byChapter = scores.reduce<Record<string, number>>((acc, s) => {
    const key = s.chapter_title.length > 15 ? s.chapter_title.slice(0, 15) + '…' : s.chapter_title
    if (!acc[key] || s.percentage > acc[key]) acc[key] = Math.round(s.percentage)
    return acc
  }, {})
  const barData = Object.entries(byChapter).map(([name, score]) => ({ name, score }))

  return (
    <div className="space-y-8">
      <div>
        <h4 className="text-sm font-medium text-muted-foreground mb-3">Score history</h4>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={timelineData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
            <Tooltip formatter={(v) => [`${v}%`, 'Score']} />
            <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div>
        <h4 className="text-sm font-medium text-muted-foreground mb-3">Best score per chapter</h4>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
            <Tooltip formatter={(v) => [`${v}%`, 'Best']} />
            <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
