const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

function getAdminToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('admin_token')
}

async function adminClient<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers })

  if (!response.ok) {
    let detail: string = 'An error occurred'
    try {
      const body = await response.json()
      detail = typeof body.detail === 'string'
        ? body.detail
        : body.message ?? detail
    } catch { /* ignore */ }
    throw new Error(detail)
  }

  return response.json() as Promise<T>
}

export async function adminLogin(email: string, password: string) {
  return adminClient<{ success: boolean; data: { token: string; email: string }; message: string }>(
    '/admin/costs/login',
    { method: 'POST', body: JSON.stringify({ email, password }) }
  )
}

export async function getAdminCosts() {
  return adminClient<{ success: boolean; data: AdminCostSummary }>('/admin/costs/summary')
}

export async function getAdminUsers() {
  return adminClient<{ success: boolean; data: { users: AdminUser[] } }>('/admin/costs/users')
}

export async function setUserTier(userId: number, tier: string) {
  return adminClient<{ success: boolean; message: string }>(
    `/admin/costs/set-tier/${userId}?tier=${tier}`,
    { method: 'PUT' }
  )
}

export interface AdminUser {
  id: number
  email: string
  full_name: string
  tier: string
}

export interface AdminCostSummary {
  total_requests: number
  total_tokens: number
  total_cost_usd: number
  by_feature: { feature: string; requests: number; tokens: number; cost_usd: number }[]
  by_user: { user_id: number; requests: number; tokens: number; cost_usd: number }[]
  by_day: { date: string; requests: number; tokens: number; cost_usd: number }[]
}
