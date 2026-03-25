'use client'

import { useAuthStore } from '@/lib/store/authStore'
import { TierCompare } from './TierCompare'

interface ProGateProps {
  children: React.ReactNode
}

export function ProGate({ children }: ProGateProps) {
  const user = useAuthStore((s) => s.user)

  if (!user || user.tier !== 'pro') {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
            🔒 Pro Feature
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Upgrade to Pro</h2>
          <p className="text-muted-foreground">
            This feature requires a Pro subscription. Upgrade to unlock AI-powered learning tools.
          </p>
        </div>
        <TierCompare />
        <p className="text-center text-sm text-muted-foreground mt-6">
          To upgrade, ask your admin to run:{' '}
          <code className="bg-slate-100 px-2 py-0.5 rounded font-mono text-xs">
            PUT /admin/costs/set-tier/{'<userId>'}?tier=pro
          </code>
        </p>
      </div>
    )
  }

  return <>{children}</>
}
