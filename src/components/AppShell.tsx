'use client'

import { type ReactNode, useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/Sidebar'
import { LanguageSelector } from '@/components/LanguageSelector'
import { useI18n } from '@/contexts/I18nContext'

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  // Close drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  return (
    <>
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Mobile sidebar drawer */}
      {mobileMenuOpen && <Sidebar onMobileClose={() => setMobileMenuOpen(false)} />}

      {/* Main content */}
      <div className="md:ml-60 min-h-screen">
        {/* Mobile header */}
        <header className="md:hidden h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 sticky top-0 z-30">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            style={{ touchAction: 'manipulation', minHeight: '44px', minWidth: '44px' }}
            aria-label="Open menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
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
          <div className="flex items-center gap-4">
            <LanguageSelector />
            <div className="h-5 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-[11px] font-medium">A</div>
              <span className="text-[13px] text-slate-600">Admin</span>
            </div>
          </div>
        </header>

        <main className="p-4 md:p-6 pb-20 md:pb-6">{children}</main>
      </div>
    </>
  )
}
