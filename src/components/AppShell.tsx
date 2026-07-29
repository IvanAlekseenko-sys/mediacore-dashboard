'use client'

import { type ReactNode, useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/Sidebar'
import { GlobalSearch } from '@/components/GlobalSearch'
import { NotificationBadge } from '@/components/NotificationBadge'
import { LanguageSelector } from '@/components/LanguageSelector'
import { useI18n } from '@/contexts/I18nContext'
import { useAuth } from '@/contexts/AuthContext'
import { IS_CONFIGURED } from '@/lib/config'

const MOBILE_NAV = [
  { href: '/', label: 'Overview', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { href: '/queue', label: 'Review', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2' },
  { href: '/projects', label: 'Projects', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2' },
  { href: '/ai', label: 'AI', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
  { href: '/settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
]

function UserSection() {
  const { user, signOut } = useAuth()
  const displayName = user?.email?.split('@')[0] || 'Admin'
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <div className="flex items-center gap-2">
      <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-[11px] font-medium">
        {initial}
      </div>
      <span className="text-[13px] text-slate-600">{displayName}</span>
    </div>
  )
}

function MobileUserSection() {
  const { user, signOut } = useAuth()
  const displayName = user?.email?.split('@')[0] || 'Admin'
  const initial = displayName.charAt(0).toUpperCase()
  const email = user?.email || 'admin@mediacore'

  return (
    <div className="px-4 py-4 border-t border-slate-800">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 text-xs">{initial}</div>
        <div className="flex-1">
          <div className="text-[13px] text-slate-200 font-medium">{displayName}</div>
          <div className="text-[11px] text-slate-500">{email}</div>
        </div>
        {signOut && (
          <button
            onClick={() => signOut()}
            className="text-[11px] text-slate-500 hover:text-slate-300"
            title="Sign out"
          >
            Sign out
          </button>
        )}
      </div>
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const pathname = usePathname()

  // Close drawer on route change
  useEffect(() => { setDrawerOpen(false) }, [pathname])

  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  return (
    <>
      <GlobalSearch />
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Mobile drawer — pure HTML/CSS, no React state issues on iOS */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50" style={{ touchAction: 'none' }}>
          {/* Overlay — using button for reliable iOS touch */}
          <button
            className="absolute inset-0 w-full h-full bg-black/50 border-0 p-0 cursor-pointer"
            onClick={closeDrawer}
            aria-label="Close menu"
            style={{ touchAction: 'none', WebkitTapHighlightColor: 'transparent' }}
          />
          {/* Drawer panel */}
          <div
            className="absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] bg-slate-900 text-slate-300 flex flex-col shadow-2xl"
            style={{ animation: 'slideIn 0.2s ease-out' }}
          >
            {/* Header with close button */}
            <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
              <Link href="/" onClick={closeDrawer} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">M</span>
                </div>
                <span className="text-white font-semibold text-[15px]">MediaCore</span>
              </Link>
              <button
                onClick={closeDrawer}
                className="w-11 h-11 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
                aria-label="Close menu"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Nav items */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {MOBILE_NAV.map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeDrawer}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-[14px] font-medium transition-colors ${
                      active ? 'bg-indigo-500/10 text-indigo-400' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                    </svg>
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            <MobileUserSection />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="md:ml-60 min-h-screen">
        {/* Mobile header */}
        <header className="md:hidden h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 sticky top-0 z-30">
          <button
            onClick={() => setDrawerOpen(true)}
            className="w-11 h-11 flex items-center justify-center -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            aria-label="Open menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center">
              <span className="text-white font-bold text-xs">M</span>
            </div>
            <span className="text-[14px] font-semibold text-slate-800">MediaCore</span>
          </Link>
          <LanguageSelector />
        </header>

        {/* Desktop header */}
        <header className="hidden md:flex h-14 bg-white border-b border-slate-200 items-center justify-between px-6 sticky top-0 z-30">
          <h1 className="text-[15px] font-semibold text-slate-800">{t('overview.title')}</h1>
          <div className="flex items-center gap-2">
            <NotificationBadge />
            <LanguageSelector />
            <div className="h-5 w-px bg-slate-200" />
            <UserSection />
          </div>
        </header>

        <main className="p-4 md:p-6 pb-20 md:pb-6">{children}</main>
      </div>
    </>
  )
}
