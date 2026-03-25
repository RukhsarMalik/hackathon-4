'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { DollarSign, Users, Zap, LogOut, RefreshCw } from 'lucide-react'
import { useAdminStore } from '@/lib/store/adminStore'
import { getAdminCosts, getAdminUsers, setUserTier, type AdminUser, type AdminCostSummary } from '@/lib/api/admin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function AdminPage() {
  const router = useRouter()
  const { adminToken, initFromStorage, clearAdmin } = useAdminStore()
  const [costs, setCosts] = useState<AdminCostSummary | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    initFromStorage()
  }, [initFromStorage])

  useEffect(() => {
    if (adminToken === null) return
    if (!adminToken) {
      router.replace('/admin/login')
      return
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminToken])

  async function fetchData() {
    setLoading(true)
    setError('')
    try {
      const [costsRes, usersRes] = await Promise.all([getAdminCosts(), getAdminUsers()])
      setCosts(costsRes.data)
      setUsers(usersRes.data.users)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load data'
      if (msg.toLowerCase().includes('admin') || msg.includes('401')) {
        clearAdmin()
        router.replace('/admin/login')
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleTierChange(userId: number, tier: string) {
    try {
      await setUserTier(userId, tier)
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, tier } : u))
    } catch {
      alert('Failed to update tier')
    }
  }

  function handleLogout() {
    clearAdmin()
    router.push('/admin/login')
  }

  if (!adminToken || loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400">Loading…</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <Button onClick={fetchData} variant="outline">Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-slate-400 text-sm">Cost tracking &amp; user management</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={fetchData} className="border-slate-600 text-slate-300 hover:bg-slate-800">
              <RefreshCw className="h-4 w-4 mr-1" /> Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout} className="border-slate-600 text-red-400 hover:bg-slate-800">
              <LogOut className="h-4 w-4 mr-1" /> Logout
            </Button>
          </div>
        </div>

        {/* Stats */}
        {costs && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <Card className="bg-slate-900 border-slate-700">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <Zap className="h-8 w-8 text-amber-400" />
                    <div>
                      <p className="text-slate-400 text-sm">Total Requests</p>
                      <p className="text-2xl font-bold text-white">{costs.total_requests}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-slate-900 border-slate-700">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-8 w-8 text-green-400" />
                    <div>
                      <p className="text-slate-400 text-sm">Total Cost</p>
                      <p className="text-2xl font-bold text-white">${costs.total_cost_usd.toFixed(4)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-slate-900 border-slate-700">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <Users className="h-8 w-8 text-blue-400" />
                    <div>
                      <p className="text-slate-400 text-sm">Total Users</p>
                      <p className="text-2xl font-bold text-white">{users.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Daily cost chart */}
            {costs.by_day.length > 0 && (
              <Card className="bg-slate-900 border-slate-700 mb-8">
                <CardHeader>
                  <CardTitle className="text-white text-base">Daily Cost (USD)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={costs.by_day.slice(0, 14).reverse()}>
                      <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{ background: '#1e293b', border: '1px solid #334155', color: '#fff' }}
                        formatter={(v: number) => [`$${v.toFixed(4)}`, 'Cost']}
                      />
                      <Bar dataKey="cost_usd" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* User management */}
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white text-base">User Management</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {users.length === 0 && (
                <p className="text-slate-400 text-sm">No users found.</p>
              )}
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-800"
                >
                  <div>
                    <p className="font-medium text-white">{user.full_name}</p>
                    <p className="text-slate-400 text-sm">{user.email}</p>
                  </div>
                  <Select
                    value={user.tier}
                    onValueChange={(tier) => handleTierChange(user.id, tier)}
                  >
                    <SelectTrigger className="w-32 bg-slate-700 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-600">
                      <SelectItem value="free" className="text-white">Free</SelectItem>
                      <SelectItem value="premium" className="text-white">Premium</SelectItem>
                      <SelectItem value="pro" className="text-white">Pro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
