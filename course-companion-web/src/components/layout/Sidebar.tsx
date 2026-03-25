'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BookOpen,
  BarChart2,
  Search,
  LayoutDashboard,
  Brain,
  ClipboardList,
  Activity,
  Settings,
  ShieldCheck,
  Lock,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { useAuthStore } from '@/lib/store/authStore'
import { useUIStore } from '@/lib/store/uiStore'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
  proOnly?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/chapters', label: 'Chapters', icon: BookOpen },
  { href: '/progress', label: 'Progress', icon: BarChart2 },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/learning-path', label: 'Learning Path', icon: Brain, proOnly: true },
  { href: '/assessments', label: 'Assessments', icon: ClipboardList, proOnly: true },
  { href: '/usage', label: 'AI Usage', icon: Activity, proOnly: true },
]

export function Sidebar() {
  const pathname = usePathname()
  const user = useAuthStore((s) => s.user)
  const { sidebarOpen } = useUIStore()
  const isPro = user?.tier === 'pro'

  if (!sidebarOpen) {
    return (
      <aside className="w-16 border-r bg-white flex flex-col pt-2 shrink-0 hidden md:flex">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                'flex items-center justify-center h-10 mx-2 rounded-md transition-colors',
                isActive ? 'bg-primary text-primary-foreground' : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              <Icon className="h-5 w-5" />
            </Link>
          )
        })}
        <div className="mt-auto pb-4">
          <Link href="/admin" title="Admin" className="flex items-center justify-center h-10 mx-2 rounded-md text-slate-400 hover:bg-slate-100">
            <ShieldCheck className="h-5 w-5" />
          </Link>
        </div>
      </aside>
    )
  }

  return (
    <aside className="w-56 border-r bg-white flex flex-col pt-2 shrink-0 hidden md:flex">
      <nav className="flex flex-col gap-1 px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          const locked = item.proOnly && !isPro

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 h-10 rounded-md text-sm font-medium transition-colors',
                isActive ? 'bg-primary text-primary-foreground' : 'text-slate-600 hover:bg-slate-100',
                locked && 'opacity-60'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
              {locked && <Lock className="h-3 w-3 ml-auto text-slate-400" />}
            </Link>
          )
        })}
      </nav>
      <div className="mt-auto px-2 pb-4">
        <Link
          href="/settings"
          className={cn(
            'flex items-center gap-3 px-3 h-10 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-100',
            pathname === '/settings' && 'bg-primary text-primary-foreground'
          )}
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
        <Link
          href="/admin"
          className={cn(
            'flex items-center gap-3 px-3 h-10 rounded-md text-sm font-medium text-slate-400 hover:bg-slate-100',
            pathname === '/admin' && 'bg-primary text-primary-foreground'
          )}
        >
          <ShieldCheck className="h-4 w-4" />
          Admin
        </Link>
      </div>
    </aside>
  )
}
