'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoOverview } from '@/lib/demo'
import { StatCard, Card, CardHeader, CardBody, EmptyState, ErrorState, DemoBanner, LoadingCard, SectionHeader, LifecycleBadge } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

export default function MissionControl() {
  const [overview, setOverview] = useState<any>(null)
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    if (!IS_CONFIGURED) {
      setOverview(demoOverview)
      setNotifications([])
      setLoading(false)
      return
    }
    try {
      const [overviewRes, notifRes] = await Promise.all([
        fetchJson<{ data?: any }>(`${API_URL}/api/mission-control/overview`),
        fetchJson<{ data?: any[] }>(`${API_URL}/api/notifications`),
      ])
      setOverview(overviewRes.data || null)
      setNotifications(notifRes.data || [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load dashboard')
      console.error(e)
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) {
    return (
      <div className="space-y-4">
        {!IS_CONFIGURED && <DemoBanner />}
        <SectionHeader title="Mission Control" description="Loading platform overview..." />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <LoadingCard key={i} />)}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        {!IS_CONFIGURED && <DemoBanner />}
        <SectionHeader title="Mission Control" description="What requires your attention" />
        <ErrorState message={error} onRetry={load} />
      </div>
    )
  }

  const pendingReview = overview?.content?.pendingReview || 0
  const publishedToday = overview?.content?.publishedToday || 0
  const failedCount = overview?.content?.failed || 0
  const activeProjects = overview?.projects?.active || 0
  const recentActivity = overview?.recentActivity || []
  const aiCost = ((overview?.ai?.costToday || 0) / 100).toFixed(2)

  return (
    <div className="space-y-4">
      {!IS_CONFIGURED && <DemoBanner />}

      <SectionHeader title="Mission Control" description="What requires your attention" />

      {/* Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Active Projects" value={activeProjects} color="indigo" href="/projects"
          icon={<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg>}
        />
        <StatCard label="Pending Review" value={pendingReview} color="yellow" href="/queue"
          icon={<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard label="Published Today" value={publishedToday} color="green"
          icon={<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard label="Failed" value={failedCount} color="red" href={failedCount > 0 ? '/queue?status=failed' : undefined}
          icon={<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>}
        />
        <StatCard label="AI Cost Today" value={`$${aiCost}`} color="blue"
          icon={<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard label="Queue" value={(overview?.content?.queued || 0) + (overview?.publishing?.queued || 0)} color="purple" href="/queue"
          icon={<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" /></svg>}
        />
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">Notifications</h2>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">{notifications.length} unread</span>
            </div>
          </CardHeader>
          <CardBody className="p-0 divide-y divide-[var(--border-subtle)]">
            {notifications.slice(0, 5).map((n: any) => (
              <div key={n.id} className="px-[var(--density-card-header-px)] py-[var(--density-card-header-py)] flex items-start gap-3">
                <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${
                  n.severity === 'error'
                    ? 'bg-[var(--status-danger)]'
                    : n.severity === 'warning'
                    ? 'bg-[var(--status-warning)]'
                    : 'bg-[var(--status-success)]'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-[var(--text-primary)]">{n.title}</div>
                  <div className="text-[12px] text-[var(--text-secondary)] mt-0.5">{n.message}</div>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)] flex-shrink-0">{formatRelative(n.created_at)}</span>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">Recent Activity</h2>
              {!IS_CONFIGURED && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-[var(--status-warning-bg)] text-[var(--status-warning)] border border-[var(--status-warning-border)]">
                  Sample
                </span>
              )}
            </div>
            <Link href="/activity" className="text-[12px] text-[var(--accent-cyan)] font-medium hover:text-[var(--accent-cyan-bright)] transition-colors">
              View All
            </Link>
          </div>
        </CardHeader>
        {recentActivity.length === 0 ? (
          <CardBody>
            <EmptyState
              icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
              title="No recent activity"
              description="Activity will appear here as content is generated and published."
            />
          </CardBody>
        ) : (
          <CardBody className="p-0 divide-y divide-[var(--border-subtle)]">
            {recentActivity.slice(0, 5).map((a: any, i: number) => (
              <div key={i} className="px-[var(--density-card-header-px)] py-[var(--density-card-header-py)] flex items-center gap-3 hover:bg-[var(--bg-surface-2)]/50 transition-colors">
                <LifecycleBadge status={a.status || 'draft'} pipelineSteps={[a.status]} />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] text-[var(--text-primary)] truncate">
                    {a.brands?.name && <span className="font-medium">{a.brands.name}</span>}
                    {a.action && <span className="text-[var(--text-secondary)]"> — {a.action}</span>}
                    {a.platform && <span className="text-[var(--text-muted)]"> → {a.platform}</span>}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">{formatRelative(a.created_at)}</div>
                </div>
              </div>
            ))}
          </CardBody>
        )}
      </Card>
    </div>
  )
}
