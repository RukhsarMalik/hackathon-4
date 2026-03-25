'use client'

import { Activity } from 'lucide-react'
import { ProGate } from '@/components/pro/ProGate'
import { StatCard } from '@/components/progress/StatCard'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageSkeleton } from '@/components/shared/PageSkeleton'
import { useMyUsage } from '@/lib/hooks/useHybrid'
import { formatCurrency } from '@/lib/utils/format'

function UsageContent() {
  const { data, isLoading } = useMyUsage()

  if (isLoading) return <PageSkeleton />

  const usage = data?.data
  if (!usage) return <p className="text-muted-foreground">No usage data available.</p>

  const usedPct = usage.monthly_limit_usd > 0
    ? Math.min(100, (usage.cost_this_month / usage.monthly_limit_usd) * 100)
    : 0

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Activity className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">AI Usage</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard label="Requests today" value={usage.requests_today} />
        <StatCard label="Tokens this month" value={usage.tokens_this_month.toLocaleString()} />
        <StatCard label="Cost this month" value={formatCurrency(usage.cost_this_month)} />
        <StatCard label="Remaining budget" value={formatCurrency(usage.remaining_usd)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Monthly budget</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Used</span>
              <span className="font-medium">
                {formatCurrency(usage.cost_this_month)} / {formatCurrency(usage.monthly_limit_usd)}
              </span>
            </div>
            <Progress value={usedPct} className="h-3" />
            <p className="text-xs text-muted-foreground">{Math.round(usedPct)}% of monthly limit used</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function UsagePage() {
  return (
    <ProGate>
      <UsageContent />
    </ProGate>
  )
}
