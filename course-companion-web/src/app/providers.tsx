'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { useAuthStore } from '@/lib/store/authStore'
import { Toaster } from '@/components/ui/toaster'
import { apiGet } from '@/lib/api/client'
import type { User } from '@/types'

function AuthInitializer() {
  const { initFromStorage, token, setAuth } = useAuthStore()

  useEffect(() => {
    initFromStorage()
  }, [initFromStorage])

  // After token is loaded from storage, fetch fresh user data from /auth/me
  // This ensures tier changes made by admin are reflected immediately
  useEffect(() => {
    if (!token) return
    apiGet<{ success: boolean; data: User }>('/auth/me')
      .then((res) => {
        if (res.success) {
          setAuth(res.data, token)
        }
      })
      .catch(() => {
        // token invalid — authStore 401 handler will clear it
      })
  }, [token, setAuth])

  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 2,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <AuthInitializer />
      {children}
      <Toaster />
    </QueryClientProvider>
  )
}
