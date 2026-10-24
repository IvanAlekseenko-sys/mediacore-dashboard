'use client'

import { type ReactNode, useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sidebar, MAIN_NAV_ITEMS, SYSTEM_NAV_ITEMS, resolveNavLabel } from '@/components/Sidebar'
import { GlobalSearch } from '@/components/GlobalSearch'
import { NotificationBadge } from '@/components/NotificationBadge'
import { LanguageSelector } from '@/components/LanguageSelector'
import { useI18n } from '@/contexts/I18nContext'
import { useAuth } from '@/contexts/AuthContext'
import { usePreferences, type Theme } from '@/contexts/PreferencesContext'

function ThemeModeControl() {
  const { preferences, hydrated, updatePreference } = usePreferences()
  const { locale } = useI18n()

  const modes: { id: Theme; label: string; title: string }[] = [
    {
      id: 'dark',
      label: 'Dark',
      title: locale === 'ru' ? 'Тёмная тема' : 'Dark theme',
    },
    {
      id: 'light',
      label: 'Light',
      title: locale === 'ru' ? 'Светлая тема' : 'Light theme',
    },
    {
      id: 'system',
      label: 'Auto',
      title: locale === 'ru' ? 'Системная тема' : 'System theme',
    },
  ]

  return (
    <div
      role="group"
      aria-label={locale === 'ru' ? 'Переключатель темы' : 'Theme selector'}
      className="hidden sm:inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]"
    >
      {modes.map((m) => {
        const active = hydrated && preferences.theme === m.id
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => updatePreference('theme', m.id)}
            title={m.title}
            aria-pressed={hydrated ? active : undefined}
            className={`px-2 py-1 rounded-md text-[12px] font-medium transition-all ${
              active
                ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--accent-cyan-border)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
            }`}
          >
            {m.label}
          </button>
        )
      })}
    </div>
  )
}

function UserSection() {
  const { user, signOut } = useAuth()
  const { locale } = useI18n()
  const displayName = user?.email?.split('@')[0] || 'Admin'
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <div className="flex items-center gap-2.5">
      <div className="w-7 h-7 rounded-full bg-[var(--accent-cyan-soft)] border border-[var(--accent-cyan-border)] flex items-center justify-center text-[var(--accent-cyan)] text-[12px] font-semibold">
        {initial}
      </div>
      <span className="text-[13px] font-medium text-[var(--text-primary)] max-w-[120px] truncate">
        {displayName}
      </span>
      {user && signOut && (
        <button
          type="button"
          onClick={() => signOut()}
          className="px-2 py-1 rounded-md text-[12px] text-[var(--text-secondary)] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          title={locale === 'ru' ? 'Выйти' : 'Sign out'}
        >
          {locale === 'ru' ? 'Выйти' : 'Sign out'}
        </button>
      )}
    </div>
  )
}

function MobileUserSection() {
  const { user, signOut } = useAuth()
  const { locale } = useI18n()
  const displayName = user?.email?.split('@')[0] || 'Admin'
  const initial = displayName.charAt(0).toUpperCase()
  const email = user?.email || 'admin@mediacore'

  return (
    <div className="px-4 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar-footer)]">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[var(--accent-cyan-soft)] border border-[var(--accent-cyan-border)] flex items-center justify-center text-[var(--nav-active-text)] text-xs font-semibold">
          {initial}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] text-[var(--text-primary)] font-medium truncate">{displayName}</div>
          <div className="text-[12px] text-[var(--text-secondary)] truncate">{email}</div>
        </div>
        {signOut && (
          <button
            type="button"
            onClick={() => signOut()}
            className="px-2.5 py-1.5 rounded-lg text-[12px] text-[var(--text-secondary)] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title={locale === 'ru' ? 'Выйти' : 'Sign out'}
          >
            {locale === 'ru' ? 'Выйти' : 'Sign out'}
          </button>
        )}
      </div>
    </div>
  )
}

function getHeaderTitle(
  pathname: string,
  t: (key: string) => string,
  locale: 'en' | 'ru'
): string {
  if (pathname === '/') return t('overview.title')
  if (pathname.startsWith('/queue')) return t('queue.title')
  if (pathname.startsWith('/projects')) return t('projects.title')
  if (pathname.startsWith('/templates')) return locale === 'ru' ? 'Шаблоны' : 'Templates'
  if (pathname.startsWith('/activity')) return locale === 'ru' ? 'Активность' : 'Activity'
  if (pathname.startsWith('/ai')) return t('nav.aiProviders')
  if (pathname.startsWith('/settings')) return t('settings.title')
  return t('overview.title')
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t, locale } = useI18n()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawerTriggerRef = useRef<HTMLButtonElement>(null)
  const drawerCloseRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    setDrawerOpen(false)
  }, [pathname])

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false)
    drawerTriggerRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!drawerOpen) return
    drawerCloseRef.current?.focus()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setDrawerOpen(false)
        drawerTriggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [drawerOpen])

  // Render clean full-screen canvas on public /login route
  if (pathname === '/login') {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {children}
      </div>
    )
  }

  const allMobileNav = [...MAIN_NAV_ITEMS, ...SYSTEM_NAV_ITEMS]
  const currentTitle = getHeaderTitle(pathname, t, locale)

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50" style={{ touchAction: 'none' }}>
          <button
            type="button"
            className="absolute inset-0 w-full h-full bg-black/65 backdrop-blur-xs border-0 p-0 cursor-pointer"
            onClick={closeDrawer}
            aria-label="Close menu"
            style={{ touchAction: 'none', WebkitTapHighlightColor: 'transparent' }}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] border-r border-[var(--border-subtle)] flex flex-col shadow-2xl"
            style={{ animation: 'slideIn 0.2s ease-out' }}
          >
            {/* Header with close button */}
            <div className="h-[var(--density-header-h)] flex items-center justify-between px-5 border-b border-[var(--border-subtle)]">
              <Link href="/" onClick={closeDrawer} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center">
                  <span className="text-slate-950 font-extrabold text-sm">M</span>
                </div>
                <span className="text-[var(--text-primary)] font-semibold text-[15px]">MediaCore</span>
              </Link>
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={closeDrawer}
                className="w-11 h-11 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--nav-hover-bg)] rounded-lg"
                aria-label="Close menu"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Nav items */}
            <nav className="flex-1 px-3 py-4 flex flex-col gap-[var(--density-nav-gap)] overflow-y-auto">
              {allMobileNav.map((item) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`)
                const label = resolveNavLabel(item, t, locale)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeDrawer}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-[14px] font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent-cyan-soft)] text-[var(--nav-active-text)] border border-[var(--accent-cyan-border)]'
                        : 'text-[var(--text-secondary)] border border-transparent hover:bg-[var(--nav-hover-bg)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <svg
                      className={`w-5 h-5 ${active ? 'text-[var(--nav-active-text)]' : 'text-[var(--text-muted)]'}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.6}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                    </svg>
                    <span>{label}</span>
                  </Link>
                )
              })}
            </nav>

            <MobileUserSection />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="md:ml-60 min-h-screen flex flex-col">
        {/* Sticky Top Header (Unified Mobile + Desktop) */}
        <header className="h-[var(--density-header-h)] bg-[var(--bg-glass)] backdrop-blur-md border-b border-[var(--border-subtle)] flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 gap-3 transition-all">
          {/* Left: Mobile Drawer Trigger + Brand / Desktop Section Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              ref={drawerTriggerRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="md:hidden w-11 h-11 flex items-center justify-center -ml-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] rounded-lg"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <Link href="/" className="md:hidden flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center">
                <span className="text-slate-950 font-extrabold text-xs">M</span>
              </div>
              <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                MediaCore
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="w-1.5 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-blue-500"
              />
              <h1 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)] truncate">
                {currentTitle}
              </h1>
            </div>
          </div>

          {/* Right: Global Search, Theme Mode, Notifications, Language, User */}
          <div className="flex items-center gap-2 md:gap-2.5">
            <GlobalSearch />
            <ThemeModeControl />
            <NotificationBadge />
            <LanguageSelector />
            <div className="hidden md:block h-5 w-px bg-[var(--border-subtle)]" />
            <div className="hidden md:block">
              <UserSection />
            </div>
          </div>
        </header>

        <main className="flex-1 mc-shell-main max-w-[1600px] w-full mx-auto transition-all">
          {children}
        </main>
      </div>
    </div>
  )
}
