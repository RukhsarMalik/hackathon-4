'use client'

import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getAdminCosts, setUserTier } from '@/lib/api/admin'
import { StatCard } from '@/components/progress/StatCard'
import { PageSkeleton } from '@/components/shared/PageSkeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatCurrency } from '@/lib/utils/format'
import { ShieldCheck } from 'lucide-react'
import { toast } from '@/components/ui/use-toast'

export default function AdminPage() {
  const [userId, setUserId] = useState('')
  const [tier, setTier] = useState<'free' | 'premium' | 'pro'>('pro')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-costs'],
    queryFn: getAdminCosts,
  })

  const tierMutation = useMutation({
    mutationFn: () => setUserTier(Number(userId), tier),
    onSuccess: (res) => {
      toast({ title: 'Tier updated', description: res.message })
      setUserId('')
    },
    onError: (err: Error) => {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    },
  })

  if (isLoading) return <PageSkeleton />

  const summary = data?.data
  const barData = summary?.by_day?.map((d) => ({
    date: d.date.slice(5),
    cost: +(d.cost_usd).toFixed(4),
  })) ?? []

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">Admin Panel</h1>
        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded ml-2">
          No auth required
        </span>
      </div>

      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Total requests" value={summary.total_requests.toLocaleString()} />
          <StatCard label="Total tokens" value={summary.total_tokens.toLocaleString()} />
          <StatCard label="Total cost" value={formatCurrency(summary.total_cost_usd)} />
        </div>
      )}

      {barData.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Daily cost</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={(v) => [`$${v}`, 'Cost']} />
                <Bar dataKey="cost" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {summary?.by_feature && summary.by_feature.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Cost by feature</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Feature</th>
                    <th className="text-right py-2">Requests</th>
                    <th className="text-right py-2">Tokens</th>
                    <th className="text-right py-2">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.by_feature.map((f) => (
                    <tr key={f.feature} className="border-b last:border-0">
                      <td className="py-2 font-mono text-xs">{f.feature}</td>
                      <td className="text-right py-2">{f.requests}</td>
                      <td className="text-right py-2">{f.tokens.toLocaleString()}</td>
                      <td className="text-right py-2">{formatCurrency(f.cost_usd)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Manage user tier</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-1">
              <Label htmlFor="userId">User ID</Label>
              <Input
                id="userId"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter user ID"
                type="number"
                min="1"
              />
            </div>
            <div className="space-y-1">
              <Label>Tier</Label>
              <Select value={tier} onValueChange={(v) => setTier(v as typeof tier)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="pro">Pro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                onClick={() => tierMutation.mutate()}
                disabled={!userId || tierMutation.isPending}
              >
                {tierMutation.isPending ? 'Updating…' : 'Set tier'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
