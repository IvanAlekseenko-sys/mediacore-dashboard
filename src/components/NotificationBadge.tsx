'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { formatRelative } from '@/lib/utils'

interface Notification {
  id: string
  type: string
  title: string
  message: string
  severity: string
  action_url?: string
  action_label?: string
  created_at: string
}

export function NotificationBadge() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      setLoading(false)
      return
    }
    loadNotifications()
    const interval = setInterval(loadNotifications, 60000)
    return () => clearInterval(interval)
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

  const loadNotifications = async () => {
    if (!IS_CONFIGURED) {
      setLoading(false)
      return
    }
    try {
      const result = await fetchJson<{ data?: Notification[] }>(`${API_URL}/api/notifications`)
      setNotifications(result.data || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const severityDot = (s: string) => {
    switch (s) {
      case 'error':
        return 'bg-rose-400'
      case 'warning':
        return 'bg-amber-400'
      case 'success':
        return 'bg-emerald-400'
      default:
        return 'bg-cyan-400'
    }
  }

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Notifications"
        aria-expanded={open}
        aria-haspopup="dialog"
        className="relative p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] hover:border-[var(--accent-cyan-border)] rounded-lg transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {notifications.length > 9 ? '9+' : notifications.length}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-xl shadow-[var(--shadow-elevated)] z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
              <h3 className="font-semibold text-[13px] text-[var(--text-primary)]">Notifications</h3>
              <Link
                href="/"
                className="text-[12px] font-medium text-[var(--accent-cyan)] hover:underline"
                onClick={() => setOpen(false)}
              >
                View All
              </Link>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
              {!IS_CONFIGURED ? (
                <div className="px-4 py-6 text-center text-[var(--text-secondary)] text-[12px]">
                  <div className="font-semibold text-[var(--status-warning)] mb-1">Demo Mode</div>
                  Live notifications require{' '}
                  <code className="font-mono text-[11px] text-[var(--accent-cyan)]">
                    NEXT_PUBLIC_API_URL
                  </code>
                  .
                </div>
              ) : loading ? (
                <div className="px-4 py-8 text-center text-[var(--text-secondary)] text-[13px]">
                  Loading...
                </div>
              ) : notifications.length === 0 ? (
                <div className="px-4 py-8 text-center text-[var(--text-secondary)] text-[13px]">
                  <div className="text-xl mb-1 text-emerald-400">✓</div>
                  All clear
                </div>
              ) : (
                notifications.slice(0, 10).map((n) => (
                  <Link
                    key={n.id}
                    href={n.action_url || '/'}
                    onClick={() => setOpen(false)}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-[var(--bg-surface-2)] transition-colors"
                  >
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${severityDot(
                        n.severity
                      )}`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                        {n.title}
                      </div>
                      <div className="text-[12px] text-[var(--text-secondary)] truncate">
                        {n.message}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
                        {formatRelative(n.created_at)}
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
