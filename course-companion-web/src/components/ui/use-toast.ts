'use client'

import { useState, useCallback } from 'react'

type ToastVariant = 'default' | 'destructive'

interface ToastData {
  id: string
  title?: string
  description?: string
  variant?: ToastVariant
  action?: React.ReactNode
}

let toastCount = 0

// Simple in-memory toast state (no context needed for small app)
const listeners: Array<(toasts: ToastData[]) => void> = []
let toasts: ToastData[] = []

function notify(newToasts: ToastData[]) {
  toasts = newToasts
  listeners.forEach((l) => l(toasts))
}

export function toast({
  title,
  description,
  variant = 'default',
}: {
  title?: string
  description?: string
  variant?: ToastVariant
}) {
  const id = String(++toastCount)
  const newToast: ToastData = { id, title, description, variant }
  notify([...toasts, newToast])
  setTimeout(() => {
    notify(toasts.filter((t) => t.id !== id))
  }, 4000)
}

export function useToast() {
  const [localToasts, setLocalToasts] = useState<ToastData[]>(toasts)

  useCallback(() => {
    const handler = (t: ToastData[]) => setLocalToasts([...t])
    listeners.push(handler)
    return () => {
      const idx = listeners.indexOf(handler)
      if (idx > -1) listeners.splice(idx, 1)
    }
  }, [])()

  return { toasts: localToasts, toast }
}
