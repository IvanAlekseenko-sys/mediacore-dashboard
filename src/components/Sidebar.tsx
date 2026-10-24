'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useI18n } from '@/contexts/I18nContext'
import { IS_CONFIGURED } from '@/lib/config'

interface NavItem {
  href: string
  labelKey?: string
  fallbackEn: string
  fallbackRu: string
  icon: string
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  {
    href: '/',
    labelKey: 'nav.overview',
    fallbackEn: 'Overview',
    fallbackRu: 'Обзор',
    icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  },
  {
    href: '/queue',
    labelKey: 'nav.reviewQueue',
    fallbackEn: 'Review Queue',
    fallbackRu: 'Очередь на проверку',
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  },
  {
    href: '/projects',
    labelKey: 'nav.projects',
    fallbackEn: 'Projects',
    fallbackRu: 'Проекты',
    icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
  },
  {
    href: '/templates',
    fallbackEn: 'Templates',
    fallbackRu: 'Шаблоны',
    icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z',
  },
  {
    href: '/activity',
    fallbackEn: 'Activity',
    fallbackRu: 'Активность',
    icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  },
]

export const SYSTEM_NAV_ITEMS: NavItem[] = [
  {
    href: '/ai',
    labelKey: 'nav.aiProviders',
    fallbackEn: 'AI Providers',
    fallbackRu: 'AI-провайдеры',
    icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
  },
  {
    href: '/settings',
    labelKey: 'nav.settings',
    fallbackEn: 'Settings',
    fallbackRu: 'Настройки',
    icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
  },
]

function Icon({ d, size = 18 }: { d: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}

export function resolveNavLabel(
  item: NavItem,
  t: (key: string) => string,
  locale: 'en' | 'ru'
): string {
  if (item.labelKey) {
    const translated = t(item.labelKey)
    if (translated && translated !== item.labelKey) return translated
  }
  return locale === 'ru' ? item.fallbackRu : item.fallbackEn
}

export function Sidebar({ onMobileClose }: { onMobileClose?: () => void }) {
  const pathname = usePathname()
  const { t, locale } = useI18n()

  const handleNavClick = () => {
    onMobileClose?.()
  }

  return (
    <aside
      aria-label="Primary Sidebar Navigation"
      className="hidden md:flex w-60 bg-[var(--bg-sidebar)] text-[var(--text-secondary)] border-r border-[var(--border-subtle)] flex-col h-screen fixed left-0 top-0 z-40 select-none"
    >
      {/* Brand Header */}
      <div className="h-[var(--density-header-h)] flex items-center justify-between px-5 border-b border-[var(--border-subtle)] transition-all">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-[var(--border-focus)]"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_16px_-4px_rgba(34,211,238,0.45)]">
            <span className="text-slate-950 font-extrabold text-sm tracking-tight">M</span>
          </div>
          <div>
            <span className="text-[var(--text-primary)] font-semibold text-[15px] tracking-tight block leading-none">
              MediaCore
            </span>
            <span className="text-[11px] font-mono text-[var(--accent-cyan)] tracking-wider uppercase block mt-1 leading-none">
              Command OS
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <NavContent pathname={pathname} t={t} locale={locale} onClick={handleNavClick} />

      {/* Telemetry / Mode Status Footer */}
      <div className="px-4 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar-footer)]">
        <div className="flex items-center justify-between text-[12px]">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <span
              className={`w-2 h-2 rounded-full ${
                IS_CONFIGURED
                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]'
                  : 'bg-amber-400'
              }`}
            />
            <span className="font-medium text-[var(--text-primary)]">
              {IS_CONFIGURED
                ? locale === 'ru'
                  ? 'API подключён'
                  : 'API Online'
                : locale === 'ru'
                ? 'Демо-режим'
                : 'Demo Mode'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">v0.5</span>
        </div>
      </div>
    </aside>
  )
}

function NavContent({
  pathname,
  t,
  locale,
  onClick,
}: {
  pathname: string
  t: (key: string) => string
  locale: 'en' | 'ru'
  onClick: () => void
}) {
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

  const renderLink = (item: NavItem) => {
    const active = isActive(item.href)
    const label = resolveNavLabel(item, t, locale)
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'group relative flex items-center gap-3 px-[var(--density-nav-px)] py-[var(--density-nav-py)] rounded-lg text-[13px] font-medium transition-all duration-150',
          active
            ? 'bg-[var(--accent-cyan-soft)] text-[var(--nav-active-text)] border border-[var(--accent-cyan-border)] shadow-[var(--glow-cyan)]'
            : 'text-[var(--text-secondary)] border border-transparent hover:bg-[var(--nav-hover-bg)] hover:text-[var(--text-primary)]'
        )}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[var(--accent-cyan)]"
          />
        )}
        <span
          className={cn(
            'transition-colors',
            active ? 'text-[var(--nav-active-text)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
          )}
        >
          <Icon d={item.icon} />
        </span>
        <span className="truncate">{label}</span>
      </Link>
    )
  }

  return (
    <nav className="flex-1 px-3 py-4 flex flex-col gap-[var(--density-nav-gap)] overflow-y-auto">
      <div className="text-[11px] font-mono font-semibold text-[var(--text-muted)] uppercase tracking-wider px-3 mb-1.5">
        {t('nav.main')}
      </div>
      {MAIN_NAV_ITEMS.map(renderLink)}

      <div className="text-[11px] font-mono font-semibold text-[var(--text-muted)] uppercase tracking-wider px-3 mt-[var(--density-nav-section-mt)] mb-1.5">
        {t('nav.system')}
      </div>
      {SYSTEM_NAV_ITEMS.map(renderLink)}
    </nav>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
