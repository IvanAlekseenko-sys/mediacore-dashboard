'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useI18n } from '@/contexts/I18nContext'
import { useState, useEffect } from 'react'

const navItems = [
  { href: '/', labelKey: 'nav.overview', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { href: '/queue', labelKey: 'nav.reviewQueue', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
  { href: '/projects', labelKey: 'nav.projects', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
]

const systemItems = [
  { href: '/ai', labelKey: 'nav.aiProviders', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
  { href: '/settings', labelKey: 'nav.settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
]

function Icon({ d, size = 18 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

export function Sidebar({ onMobileClose }: { onMobileClose?: () => void }) {
  const pathname = usePathname()
  const { t } = useI18n()
  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname.startsWith(href)

  const handleNavClick = () => { onMobileClose?.() }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 bg-slate-900 text-slate-300 flex-col h-screen fixed left-0 top-0 z-40">
        <div className="h-16 flex items-center px-5 border-b border-slate-800">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="text-white font-semibold text-[15px]">MediaCore</span>
          </Link>
        </div>
        <NavContent pathname={pathname} t={t} onClick={handleNavClick} />
      </aside>

      {/* Mobile drawer */}
      <aside className="md:hidden fixed inset-0 z-50 flex" style={{ touchAction: 'none' }}>
        {/* Backdrop - must handle both click and touch */}
        <div
          className="absolute inset-0 bg-black/50"
          onClick={onMobileClose}
          onTouchEnd={(e) => { e.preventDefault(); onMobileClose?.() }}
          style={{ touchAction: 'none' }}
        />
        {/* Drawer */}
        <div className="relative w-72 max-w-[85vw] bg-slate-900 text-slate-300 flex flex-col h-full shadow-2xl animate-slide-in" style={{ touchAction: 'pan-y' }}>
          <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
            <Link href="/" className="flex items-center gap-2.5" onClick={handleNavClick}>
              <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">M</span>
              </div>
              <span className="text-white font-semibold text-[15px]">MediaCore</span>
            </Link>
            <button
              onClick={onMobileClose}
              onTouchEnd={(e) => { e.preventDefault(); onMobileClose?.() }}
              className="p-3 text-slate-400 hover:text-white active:bg-slate-800 rounded-lg"
              style={{ touchAction: 'manipulation', minHeight: '44px', minWidth: '44px' }}
              aria-label="Close menu"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <NavContent pathname={pathname} t={t} onClick={handleNavClick} />
        </div>
      </aside>
    </>
  )
}

function NavContent({ pathname, t, onClick }: { pathname: string; t: any; onClick: () => void }) {
  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname.startsWith(href)

  return (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider px-3 mb-2">{t('nav.main')}</div>
      {navItems.map((item) => (
        <Link key={item.href} href={item.href} onClick={onClick}
          className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150', isActive(item.href) ? 'bg-indigo-500/10 text-indigo-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200')}>
          <Icon d={item.icon} />
          {t(item.labelKey)}
        </Link>
      ))}
      <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider px-3 mt-6 mb-2">{t('nav.system')}</div>
      {systemItems.map((item) => (
        <Link key={item.href} href={item.href} onClick={onClick}
          className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150', isActive(item.href) ? 'bg-indigo-500/10 text-indigo-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200')}>
          <Icon d={item.icon} />
          {t(item.labelKey)}
        </Link>
      ))}
    </nav>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
