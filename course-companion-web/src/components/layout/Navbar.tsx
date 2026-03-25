'use client'

import { BookOpen, LogOut, Menu, MessageSquare, User } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/lib/store/authStore'
import { useUIStore } from '@/lib/store/uiStore'
import { getTierColor } from '@/lib/utils/tier'
import type { Tier } from '@/lib/utils/tier'

export function Navbar() {
  const router = useRouter()
  const { user, clearAuth } = useAuthStore()
  const { toggleSidebar, toggleChat } = useUIStore()

  function handleLogout() {
    clearAuth()
    router.push('/login')
  }

  return (
    <header className="h-14 border-b bg-white flex items-center px-4 gap-3 sticky top-0 z-40">
      <Button variant="ghost" size="icon" onClick={toggleSidebar} className="shrink-0">
        <Menu className="h-5 w-5" />
      </Button>

      <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-slate-900 mr-auto">
        <BookOpen className="h-5 w-5 text-primary" />
        <span className="hidden sm:block">Course Companion</span>
      </Link>

      {user && (
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={`text-xs capitalize hidden sm:flex ${getTierColor(user.tier as Tier)}`}
          >
            {user.tier}
          </Badge>

          <Button variant="ghost" size="icon" onClick={toggleChat} title="AI Chat">
            <MessageSquare className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-1">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-medium hidden md:block">{user.full_name}</span>
          </div>

          <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      )}
    </header>
  )
}
