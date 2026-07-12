'use client'

import { useState, useEffect } from 'react'
import { useI18n } from '@/contexts/I18nContext'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { DemoBanner } from '@/components/ui'

export default function MissionControl() {
  const { t } = useI18n()
  const [overview, setOverview] = useState<any>(null)
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const f = async () => {
      try {
        const [overviewRes, notifRes] = await Promise.all([
          fetchJson<{ data?: any }>(`${API_URL}/api/mission-control/overview`),
          fetchJson<{ data?: any[] }>(`${API_URL}/api/notifications`),
        ])
        setOverview(overviewRes.data || null)
        setNotifications(notifRes.data || [])
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }
    f()
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400 text-sm">Loading...</div>

  return (
    <div className="space-y-4">
      {!IS_CONFIGURED && <DemoBanner />}

      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Mission Control</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t('dashboard.whatNeedsAttention')}</p>
      </div>

      {/* Status Cards - 2x2 on mobile, 4 cols on desktop */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/projects" className="bg-white rounded-xl p-4 border border-slate-200 hover:border-indigo-300 transition-colors">
          <div className="text-2xl font-bold text-indigo-600">{overview?.projects?.active || 0}</div>
          <div className="text-xs text-slate-500 mt-0.5">{t('dashboard.activeProjects')}</div>
        </Link>
        <Link href="/queue" className="bg-white rounded-xl p-4 border border-slate-200 hover:border-yellow-300 transition-colors">
          <div className="text-2xl font-bold text-yellow-600">{overview?.content?.pendingReview || 0}</div>
          <div className="text-xs text-slate-500 mt-0.5">{t('dashboard.awaitingReview')}</div>
        </Link>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="text-2xl font-bold text-green-600">{overview?.content?.publishedToday || 0}</div>
          <div className="text-xs text-slate-500 mt-0.5">{t('dashboard.publishedToday')}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="text-2xl font-bold text-blue-600">${((overview?.ai?.costToday || 0) / 100).toFixed(2)}</div>
          <div className="text-xs text-slate-500 mt-0.5">{t('dashboard.aiCostToday')}</div>
        </div>
      </div>

      {/* Quick Actions - 3 columns on mobile */}
      <div className="grid grid-cols-3 gap-2">
        <Link href="/projects" className="bg-white rounded-xl p-3 border border-slate-200 text-center hover:border-indigo-300 transition-colors">
          <div className="text-xl mb-1">📁</div>
          <div className="text-xs font-medium text-slate-700">{t('dashboard.projects')}</div>
        </Link>
        <Link href="/queue" className="bg-white rounded-xl p-3 border border-slate-200 text-center hover:border-indigo-300 transition-colors">
          <div className="text-xl mb-1">📋</div>
          <div className="text-xs font-medium text-slate-700">{t('dashboard.review')}</div>
        </Link>
        <Link href="/templates" className="bg-white rounded-xl p-3 border border-slate-200 text-center hover:border-indigo-300 transition-colors">
          <div className="text-xl mb-1">🎨</div>
          <div className="text-xs font-medium text-slate-700">{t('dashboard.templates')}</div>
        </Link>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-4 py-3 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-800">{t('dashboard.notifications')}</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {notifications.slice(0, 5).map((n: any) => (
              <div key={n.id} className="px-4 py-3">
                <div className="text-sm font-medium text-slate-700">{n.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{n.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">{t('dashboard.recentActivity')}</h2>
          <Link href="/activity" className="text-xs text-indigo-600">{t('common.viewAll')}</Link>
        </div>
        <div className="divide-y divide-slate-100">
          {overview?.recentActivity?.slice(0, 5).map((a: any, i: number) => (
            <div key={i} className="px-4 py-3 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-indigo-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm text-slate-700 truncate">{a.action}</div>
                <div className="text-xs text-slate-400">{new Date(a.created_at).toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
