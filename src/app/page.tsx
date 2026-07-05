'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { SetupBanner } from '@/components/SetupBanner'
import { fetchJson } from '@/lib/fetch'
import { formatRelative, statusColor } from '@/lib/utils'
import { t } from '@/lib/i18n'

interface Overview {
  projects: { total: number; active: number }
  content: { total: number; pendingReview: number; publishedToday: number }
  publications: { total: number; failed: number }
  schedules: { active: number }
  ai: { tokensToday: number; costToday: number }
  recentActivity: any[]
}

interface Notification {
  id: string
  type: string
  title: string
  message: string
  severity: string
  action_url?: string
  action_label?: string
  brand_id?: string
  created_at: string
}

export default function MissionControl() {
  if (!IS_CONFIGURED) return <SetupBanner />
  const [overview, setOverview] = useState<Overview | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewRes, notifRes] = await Promise.all([
          fetchJson<{ data?: Overview }>(`${API_URL}/api/mission-control/overview`),
          fetchJson<{ data?: Notification[] }>(`${API_URL}/api/notifications`),
        ])
        setOverview(overviewRes.data || null)
        setNotifications(notifRes.data || [])
      } catch (e) { console.error('Failed:', e) } finally { setLoading(false) }
    }
    fetchData()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-pulse text-gray-400">Loading Mission Control...</div>
    </div>
  )

  const severityColor = (s: string) => {
    switch (s) {
      case 'error': return 'bg-red-50 text-red-700 border-red-200'
      case 'warning': return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      case 'success': return 'bg-green-50 text-green-700 border-green-200'
      default: return 'bg-blue-50 text-blue-700 border-blue-200'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('mc.title')}</h1>
          <p className="text-sm text-gray-500">{t('mc.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/templates" className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg hover:bg-gray-200">{t('nav.templates')}</Link>
          <Link href="/settings" className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg hover:bg-gray-200">{t('nav.settings')}</Link>
        </div>
      </div>

      {/* Operational Status */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link href="/projects" className="bg-white rounded-xl p-4 border hover:border-blue-300 transition-colors">
          <div className="text-2xl font-bold">{overview?.projects.active || 0}</div>
          <div className="text-sm text-gray-500">{t('mc.activeProjects')}</div>
        </Link>
        <Link href="/queue" className="bg-white rounded-xl p-4 border hover:border-yellow-300 transition-colors">
          <div className="text-2xl font-bold text-yellow-600">{overview?.content.pendingReview || 0}</div>
          <div className="text-sm text-gray-500">{t('mc.awaitingReview')}</div>
        </Link>
        <div className="bg-white rounded-xl p-4 border">
          <div className="text-2xl font-bold text-green-600">{overview?.content.publishedToday || 0}</div>
          <div className="text-sm text-gray-500">{t('mc.publishedToday')}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border">
          <div className="text-2xl font-bold text-blue-600">${((overview?.ai.costToday || 0) / 100).toFixed(2)}</div>
          <div className="text-sm text-gray-500">{t('mc.aiCostToday')}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notifications */}
        <div className="lg:col-span-2 bg-white rounded-xl border">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <h2 className="font-semibold">{t('mc.notifications')}</h2>
            <span className="text-xs text-gray-500">{notifications.length} items</span>
          </div>
          <div className="divide-y max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500">
                <div className="text-3xl mb-2">✅</div>
                {t('mc.allClear')}
              </div>
            ) : notifications.map((n) => (
              <div key={n.id} className={`px-4 py-3 border-l-4 ${severityColor(n.severity)}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{n.title}</div>
                    <div className="text-xs opacity-75 mt-0.5 truncate">{n.message}</div>
                    <div className="text-xs opacity-50 mt-1">{formatRelative(n.created_at)}</div>
                  </div>
                  {n.action_url && (
                    <Link href={n.action_url} className="ml-3 px-2 py-1 text-xs bg-white rounded border hover:bg-gray-50 whitespace-nowrap">
                      {n.action_label || t('search.open')}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions & Status */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl border p-4">
            <h3 className="font-semibold mb-3">{t('mc.quickActions')}</h3>
            <div className="space-y-2">
              <Link href="/projects/new" className="block w-full text-left px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-center">
                {t('mc.newProject')}
              </Link>
              <Link href="/templates" className="block w-full text-left px-3 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 text-center">
                {t('mc.browseTemplates')}
              </Link>
              <Link href="/queue" className="block w-full text-left px-3 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 text-center">
                {t('mc.reviewQueue')}
              </Link>
            </div>
          </div>

          {/* Operational Stats */}
          <div className="bg-white rounded-xl border p-4">
            <h3 className="font-semibold mb-3">{t('mc.systemStatus')}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">{t('nav.projects')}</span>
                <span className="font-medium">{overview?.projects.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{t('nav.prompts')}</span>
                <span className="font-medium">{overview?.schedules.active || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{t('content.published')}</span>
                <span className="font-medium">{overview?.publications.total || 0}</span>
              </div>
              {overview && overview.publications.failed > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>{t('content.failed')}</span>
                  <span className="font-medium">{overview.publications.failed}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">{t('mc.aiCostToday')}</span>
                <span className="font-medium">{overview?.ai.tokensToday || 0}</span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl border p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">{t('mc.recentActivity')}</h3>
              <Link href="/activity" className="text-xs text-blue-600">{t('mc.viewAll')}</Link>
            </div>
            <div className="space-y-2">
              {overview?.recentActivity?.slice(0, 5).map((a: any, i: number) => (
                <div key={i} className="flex items-start gap-2 text-xs">
                  <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                  <div>
                    <span className="font-medium">{a.action}</span>
                    <span className="text-gray-500 ml-1">{formatRelative(a.created_at)}</span>
                  </div>
                </div>
              ))}
              {(!overview?.recentActivity || overview.recentActivity.length === 0) && (
                <div className="text-xs text-gray-400 text-center py-2">{t('activity.noResults')}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
