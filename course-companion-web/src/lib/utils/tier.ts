import type { User } from '@/types'

export type Tier = 'free' | 'premium' | 'pro'

const TIER_ORDER: Record<Tier, number> = {
  free: 0,
  premium: 1,
  pro: 2,
}

export function isProUser(user: User | null): boolean {
  return user?.tier === 'pro'
}

export function isPremiumOrAbove(user: User | null): boolean {
  if (!user) return false
  return TIER_ORDER[user.tier] >= TIER_ORDER['premium']
}

export function canAccessTier(userTier: Tier, requiredTier: Tier): boolean {
  return TIER_ORDER[userTier] >= TIER_ORDER[requiredTier]
}

export function getTierColor(tier: Tier): string {
  switch (tier) {
    case 'pro':
      return 'text-amber-600 bg-amber-50 border-amber-200'
    case 'premium':
      return 'text-purple-600 bg-purple-50 border-purple-200'
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200'
  }
}

export function getTierBadgeVariant(tier: Tier): 'default' | 'secondary' | 'outline' {
  switch (tier) {
    case 'pro':
      return 'default'
    case 'premium':
      return 'secondary'
    default:
      return 'outline'
  }
}
