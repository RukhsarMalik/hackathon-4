'use client'

import { useAuthStore } from '@/lib/store/authStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { getTierColor } from '@/lib/utils/tier'
import type { Tier } from '@/lib/utils/tier'

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user)

  if (!user) return null

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Full name</p>
              <p className="font-medium">{user.full_name}</p>
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="font-medium">{user.email}</p>
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Subscription tier</p>
              <Badge variant="outline" className={`mt-1 capitalize ${getTierColor(user.tier as Tier)}`}>
                {user.tier}
              </Badge>
            </div>
          </div>
          <Separator />
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">Password</p>
            <p className="text-sm text-muted-foreground italic">
              Contact your admin to change your password for this demo.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
