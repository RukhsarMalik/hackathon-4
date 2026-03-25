'use client'

import { useEffect } from 'react'
import { useAuthStore } from '@/lib/store/authStore'

export function useAuth() {
  const { user, token, setAuth, clearAuth, initFromStorage } = useAuthStore()

  useEffect(() => {
    initFromStorage()

    // Listen for session expiry events from apiClient
    const handleExpiry = () => clearAuth()
    window.addEventListener('auth:expired', handleExpiry)
    return () => window.removeEventListener('auth:expired', handleExpiry)
  }, [initFromStorage, clearAuth])

  return {
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading: false,
    tier: user?.tier ?? 'free',
    setAuth,
    clearAuth,
  }
}
