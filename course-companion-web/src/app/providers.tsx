'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { useAuthStore } from '@/lib/store/authStore'
import { Toaster } from '@/components/ui/toaster'

function AuthInitializer() {
  const initFromStorage = useAuthStore((s) => s.initFromStorage)
  useEffect(() => {
    initFromStorage()
  }, [initFromStorage])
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
