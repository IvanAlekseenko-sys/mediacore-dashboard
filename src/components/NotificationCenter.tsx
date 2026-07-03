'use client'

import { useState, useEffect } from 'react'
import { cn, formatRelative, statusColor } from '@/lib/utils'

interface Notification {
  id: string
  type: 'success' | 'error' | 'info'
  title: string
  message: string
  timestamp: string
  action?: { label: string; href: string }
}

export function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])

  // Simulated notifications — in production, use WebSocket
  useEffect(() => {
    setNotifications([
      {
        id: '1',
        type: 'error',
        title: 'Publish Failed',
        message: 'History Today — "Roman Empire..." failed to publish to TikTok. Rate limit exceeded.',
        timestamp: new Date(Date.now() - 720000).toISOString(),
        action: { label: 'Retry', href: '#' },
      },
      {
        id: '2',
        type: 'success',
        title: 'Published',
        message: 'Daily Globe Facts — "Mount Fuji..." published to Instagram.',
        timestamp: new Date(Date.now() - 120000).toISOString(),
        action: { label: 'View Post', href: '#' },
      },
      {
        id: '3',
        type: 'success',
        title: 'Published',
        message: 'Daily Globe Facts — "Mount Fuji..." published to Telegram.',
        timestamp: new Date(Date.now() - 300000).toISOString(),
        action: { label: 'View Post', href: '#' },
      },
    ])
  }, [])

  const unread = notifications.length

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 text-gray-500 hover:text-gray-700 transition-colors"
      >
        <span className="text-xl">🔔</span>
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-2xl border z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <span className="font-semibold text-sm">Notifications</span>
              <button className="text-xs text-blue-600 hover:text-blue-800">Mark All Read</button>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.map((n) => (
                <div key={n.id} className="px-4 py-3 border-b last:border-0 hover:bg-gray-50">
                  <div className="flex items-start gap-3">
                    <span className={cn(
                      'mt-0.5 w-2 h-2 rounded-full flex-shrink-0',
                      n.type === 'success' ? 'bg-green-500' : n.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                    )} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{n.title}</div>
                      <div className="text-sm text-gray-600 mt-0.5">{n.message}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-400">{formatRelative(n.timestamp)}</span>
                        {n.action && (
                          <a href={n.action.href} className="text-xs text-blue-600 hover:text-blue-800">
                            {n.action.label}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
