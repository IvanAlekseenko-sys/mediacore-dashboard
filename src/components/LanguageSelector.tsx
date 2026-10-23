'use client'

import { useState, useRef, useEffect } from 'react'
import { useI18n } from '@/contexts/I18nContext'

const languages = [
  { code: 'en' as const, label: 'English', short: 'EN', flag: '🇺🇸' },
  { code: 'ru' as const, label: 'Русский', short: 'RU', flag: '🇷🇺' },
]

export function LanguageSelector() {
  const { locale, setLocale } = useI18n()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open])

  const current = languages.find((l) => l.code === locale) || languages[0]

  return (
    <div ref={ref} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Select language"
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] hover:border-[var(--accent-cyan-border)] rounded-lg text-[12px] font-medium text-[var(--text-primary)] transition-colors"
      >
        <span aria-hidden="true">{current.flag}</span>
        <span className="hidden sm:inline">{current.label}</span>
        <span className="sm:hidden font-mono">{current.short}</span>
        <svg
          className={`w-3.5 h-3.5 text-[var(--text-secondary)] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-40 bg-[var(--bg-surface-1)] rounded-xl shadow-[var(--shadow-elevated)] border border-[var(--border-default)] py-1 z-50">
          {languages.map((lang) => {
            const active = locale === lang.code
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setLocale(lang.code)
                  setOpen(false)
                }}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2 text-[13px] transition-colors',
                  active
                    ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] font-medium'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
                )}
              >
                <span aria-hidden="true">{lang.flag}</span>
                <span>{lang.label}</span>
                {active && <span className="ml-auto text-[var(--accent-cyan)]">✓</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
