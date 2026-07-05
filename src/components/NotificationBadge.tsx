'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL } from '@/lib/config'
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

  useEffect(() => {
    loadNotifications()
    const interval = setInterval(loadNotifications, 60000)
    return () => clearInterval(interval)
  }, [])

  const loadNotifications = async () => {
    try {
      const result = await fetchJson<{ data?: Notification[] }>(`${API_URL}/api/notifications`)
      setNotifications(result.data || [])
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  const severityDot = (s: string) => {
    switch (s) {
      case 'error': return 'bg-red-500'
      case 'warning': return 'bg-yellow-500'
      case 'success': return 'bg-green-500'
      default: return 'bg-blue-500'
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {notifications.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {notifications.length > 9 ? '9+' : notifications.length}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-xl border z-50">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="font-semibold text-sm">Notifications</h3>
              <Link href="/" className="text-xs text-blue-600" onClick={() => setOpen(false)}>View All</Link>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {loading ? (
                <div className="px-4 py-8 text-center text-gray-400 text-sm">Loading...</div>
              ) : notifications.length === 0 ? (
                <div className="px-4 py-8 text-center text-gray-500 text-sm">
                  <div className="text-2xl mb-1">✅</div>
                  All clear
                </div>
              ) : (
                notifications.slice(0, 10).map((n) => (
                  <Link
                    key={n.id}
                    href={n.action_url || '/'}
                    onClick={() => setOpen(false)}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 border-b last:border-0"
                  >
                    <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${severityDot(n.severity)}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{n.title}</div>
                      <div className="text-xs text-gray-500 truncate">{n.message}</div>
                      <div className="text-xs text-gray-400 mt-1">{formatRelative(n.created_at)}</div>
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
