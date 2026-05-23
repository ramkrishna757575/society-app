'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Building2,
  Home,
  IndianRupee,
  Receipt,
  BookOpen,
  Users,
  Settings,
  LogOut,
} from 'lucide-react'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ALL'] },
  { href: '/societies', label: 'Societies', icon: Building2, roles: ['SUPER_ADMIN'] },
  { href: '/flats', label: 'Flats & Blocks', icon: Home, roles: ['ALL'] },
  { href: '/collections', label: 'Collections', icon: IndianRupee, roles: ['ALL'] },
  { href: '/expenses', label: 'Expenses', icon: Receipt, roles: ['ALL'] },
  { href: '/ledger', label: 'Ledger', icon: BookOpen, roles: ['ALL'] },
  { href: '/members', label: 'Members', icon: Users, roles: ['SOCIETY_ADMIN', 'TREASURER'] },
  { href: '/settings', label: 'Settings', icon: Settings, roles: ['ALL'] },
]

interface SidebarProps {
  user: {
    name: string
    role: string
    societyName: string
  }
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()

  const filteredNav = navItems.filter(
    (item) =>
      item.roles.includes('ALL') || item.roles.includes(user.role) || user.role === 'SUPER_ADMIN'
  )

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/login'
  }

  return (
    <aside className="w-64 bg-gray-900 dark:bg-gray-950 text-white flex flex-col fixed h-full">
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg">SocietyTrack</h1>
            <p className="text-xs text-gray-400 truncate max-w-[180px]">{user.societyName}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {filteredNav.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white w-full transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  )
}
