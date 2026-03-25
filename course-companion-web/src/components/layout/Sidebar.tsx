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
  Lock,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { useAuthStore } from '@/lib/store/authStore'
import { useUIStore } from '@/lib/store/uiStore'
import { Button } from '@/components/ui/button'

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
  const { sidebarOpen, setSidebarOpen } = useUIStore()
  const isPro = user?.tier === 'pro'

  const navLinks = (
    <>
      <nav className="flex flex-col gap-1 px-2 pt-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          const locked = item.proOnly && !isPro

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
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
          onClick={() => setSidebarOpen(false)}
          className={cn(
            'flex items-center gap-3 px-3 h-10 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-100',
            pathname === '/settings' && 'bg-primary text-primary-foreground'
          )}
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-64 bg-white z-50 flex flex-col shadow-xl transition-transform duration-200 md:hidden',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between px-4 h-14 border-b">
          <span className="font-semibold text-slate-900">Menu</span>
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        {navLinks}
      </aside>

      {/* Desktop sidebar — collapsed (icons only) */}
      {!sidebarOpen && (
        <aside className="w-16 border-r bg-white flex-col pt-2 shrink-0 hidden md:flex">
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
        </aside>
      )}

      {/* Desktop sidebar — expanded */}
      {sidebarOpen && (
        <aside className="w-56 border-r bg-white flex-col pt-2 shrink-0 hidden md:flex">
          {navLinks}
        </aside>
      )}
    </>
  )
}
