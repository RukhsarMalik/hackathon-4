import { apiGet, apiPut } from './client'
import type { AdminCostResponse, SetTierResponse } from '@/types'

export async function getAdminCosts(): Promise<AdminCostResponse> {
  return apiGet<AdminCostResponse>('/admin/costs/summary')
}

export async function setUserTier(
  userId: number,
  tier: 'free' | 'premium' | 'pro'
): Promise<SetTierResponse> {
  return apiPut<SetTierResponse>(`/admin/costs/set-tier/${userId}?tier=${tier}`)
}
