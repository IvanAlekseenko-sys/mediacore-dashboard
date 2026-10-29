'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, demoContent, demoSchedules, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useToast } from '@/components/Toast'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { StatCard, StatusBadge, Card, CardHeader, DemoBanner, EmptyState, ErrorState, LoadingCard } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

const NAV_ITEMS = [
  { href: 'content', label: 'Content', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  { href: 'prompts', label: 'Prompts', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' },
  { href: 'ai-config', label: 'AI Config', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
  { href: 'assets', label: 'Assets', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { href: 'schedules', label: 'Schedules', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  { href: 'settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
]

export default function ProjectDashboard() {
  const params = useParams()
  const { toast } = useToast()
  const brandId = params.id as string
  const [brand, setBrand] = useState<any>(null)
  const [content, setContent] = useState<any[]>([])
  const [schedules, setSchedules] = useState<any[]>([])
  const [schedulesError, setSchedulesError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [actionMenu, setActionMenu] = useState<string | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    setNotFound(false)

    if (!IS_CONFIGURED) {
      const b = demoBrands.find((x) => x.id === brandId)
      if (!b) {
        setBrand(null)
        setNotFound(true)
      } else {
        setBrand(b)
        setContent(demoContent.filter((c) => c.brand_id === b.id))
        setSchedules(demoSchedules.filter((s) => s.brand_id === b.id))
      }
      setLoading(false)
      return
    }

    try {
      const [b, c] = await Promise.all([
        fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`),
        fetchJson<{ data?: any[] }>(`${API_URL}/api/content/brand/${brandId}`),
      ])
      if (!b.data) {
        setNotFound(true)
      } else {
        setBrand(b.data)
        setContent(c.data || [])
      }
    } catch (e) {
      console.error(e)
      setLoadError(e instanceof Error ? e.message : 'Failed to load project')
      setLoading(false)
      return
    }

    // Schedules are loaded separately so a schedule failure does not hide the project
    try {
      const s = await fetchJson<{ data?: any[] }>(`${API_URL}/api/schedules/brand/${brandId}`)
      setSchedules(s.data || [])
      setSchedulesError(false)
    } catch (e) {
      console.error(e)
      setSchedules([])
      setSchedulesError(true)
    } finally {
      setLoading(false)
    }
  }, [brandId])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!actionMenu) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActionMenu(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [actionMenu])

  const approveContent = async (id: string) => {
    setActionMenu(null)
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/content/${id}/approve`, { method: 'POST' })
      setContent((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'approved' } : c)))
      toast('Content approved')
    } catch (e) {
      console.error(e)
    }
  }

  const requestDelete = (id: string) => {
    setActionMenu(null)
    setPendingDeleteId(id)
  }

  const confirmDelete = async () => {
    if (!pendingDeleteId || busy) return
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      setPendingDeleteId(null)
      return
    }
    const id = pendingDeleteId
    setBusy(true)
    try {
      await apiRequest(`/api/content/${id}`, { method: 'DELETE' })
      setContent((prev) => prev.filter((c) => c.id !== id))
      toast('Content deleted')
    } catch (e) {
      // apiRequest already surfaces an error toast; content list is left unchanged on failure
      console.error(e)
    } finally {
      setBusy(false)
      setPendingDeleteId(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {!IS_CONFIGURED && <DemoBanner />}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <LoadingCard key={i} />)}
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <Link href="/projects" className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">← Projects</Link>
        <ErrorState message={loadError} onRetry={load} />
      </div>
    )
  }

  if (notFound || !brand) {
    return (
      <div className="space-y-6">
        {!IS_CONFIGURED && <DemoBanner />}
        <Link href="/projects" className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">← Projects</Link>
        <EmptyState
          icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" /></svg>}
          title="Project not found"
          description={IS_CONFIGURED ? `No project exists with ID "${brandId}".` : `"${brandId}" is not one of the sample demo projects.`}
          action={<Link href="/projects" className="text-[13px] font-medium text-[var(--accent-cyan)] hover:text-[var(--accent-cyan-bright)]">Back to projects</Link>}
        />
      </div>
    )
  }

  const pending = content.filter((c) => c.status === 'pending_review').length
  const approved = content.filter((c) => c.status === 'approved').length
  const published = content.filter((c) => c.status === 'published').length
  const failed = content.filter((c) => c.status === 'failed').length

  const quickActionClass =
    'mc-card flex-1 bg-[var(--bg-surface-1)] rounded-xl border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-[var(--density-card-pad)] hover:border-[var(--accent-cyan-border)] hover:shadow-[var(--glow-cyan)] transition-all text-center'
  const linkAccent = 'text-[12px] font-medium text-[var(--accent-cyan)] hover:text-[var(--accent-cyan-bright)] transition-colors'
  const rowPad = 'px-[var(--density-card-header-px)] py-[var(--density-card-header-py)]'

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link href="/projects" className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">← Projects</Link>
          <h1 className="text-[20px] font-bold tracking-tight text-[var(--text-primary)] mt-1">
            {brand.name || 'Project'}
            {!IS_CONFIGURED && (
              <span className="ml-2 align-middle px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-[var(--status-warning-bg)] text-[var(--status-warning)] border border-[var(--status-warning-border)]">Sample</span>
            )}
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">{brand.config?.content?.niche || 'General'} · {brand.config?.publishing?.platforms?.filter((p: any) => p.enabled).length || 0} platform(s)</p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/projects/${brandId}/content/new`}
            className="inline-flex items-center gap-2 px-[var(--density-btn-md-px)] py-[var(--density-btn-md-py)] text-[13px] font-medium text-white bg-gradient-to-r from-blue-600 to-cyan-600 border border-cyan-400/30 hover:from-blue-500 hover:to-cyan-500 shadow-[var(--glow-blue)] rounded-lg transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Generate
          </Link>
        </div>
      </div>

      {/* Project Navigation */}
      <nav aria-label="Project sections" className="flex gap-1 bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] rounded-lg p-1 overflow-x-auto">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={`/projects/${brandId}/${item.href}`}
            className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-[var(--text-secondary)] rounded-lg hover:bg-[var(--bg-surface-1)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d={item.icon} /></svg>
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Pending Review" value={pending} color="yellow" href={`/projects/${brandId}/content?status=pending_review`} />
        <StatCard label="Approved" value={approved} color="blue" href={`/projects/${brandId}/content?status=approved`} />
        <StatCard label="Published" value={published} color="green" href={`/projects/${brandId}/content?status=published`} />
        <StatCard label="Failed" value={failed} color="red" href={`/projects/${brandId}/content?status=failed`} />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href={`/projects/${brandId}/content`} className={quickActionClass}>
          <div className="text-2xl mb-1">📚</div>
          <div className="text-[13px] font-medium text-[var(--text-primary)]">Content Library</div>
          <div className="text-[12px] text-[var(--text-muted)]">View all content</div>
        </Link>
        <Link href={`/projects/${brandId}/content/new`} className={quickActionClass}>
          <div className="text-2xl mb-1">✨</div>
          <div className="text-[13px] font-medium text-[var(--text-primary)]">Generate New</div>
          <div className="text-[12px] text-[var(--text-muted)]">Create content</div>
        </Link>
        <Link href={`/projects/${brandId}/prompts`} className={quickActionClass}>
          <div className="text-2xl mb-1">💬</div>
          <div className="text-[13px] font-medium text-[var(--text-primary)]">Prompts</div>
          <div className="text-[12px] text-[var(--text-muted)]">Manage prompts</div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Content */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">Recent Content</h2>
              <Link href={`/projects/${brandId}/content`} className={linkAccent}>View All →</Link>
            </div>
          </CardHeader>
          <div className="divide-y divide-[var(--border-subtle)]">
            {content.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <div className="text-3xl mb-2">📝</div>
                <div className="text-[13px] text-[var(--text-secondary)]">No content yet</div>
                <Link href={`/projects/${brandId}/content/new`} className={`mt-2 inline-block ${linkAccent}`}>Generate your first content →</Link>
              </div>
            ) : content.slice(0, 5).map((item: any) => (
              <div key={item.id} className={`flex items-center justify-between ${rowPad} hover:bg-[var(--bg-surface-2)] transition-colors group`}>
                <Link href={`/projects/${brandId}/content/${item.id}`} className="flex-1 min-w-0 mr-3">
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={item.status} />
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">{formatRelative(item.created_at)}</span>
                  </div>
                  <p className="text-[13px] text-[var(--text-primary)] truncate">{item.body?.substring(0, 60)}...</p>
                </Link>
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Content actions"
                    aria-haspopup="menu"
                    aria-expanded={actionMenu === item.id}
                    onClick={() => setActionMenu(actionMenu === item.id ? null : item.id)}
                    className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" /></svg>
                  </button>
                  {actionMenu === item.id && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setActionMenu(null)} />
                      <div role="menu" className="absolute right-0 top-full mt-1 w-40 bg-[var(--bg-surface-1)] rounded-lg shadow-[var(--shadow-elevated)] border border-[var(--border-default)] z-50 py-1">
                        <Link role="menuitem" href={`/projects/${brandId}/content/${item.id}`} className="block px-3 py-1.5 text-[12px] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]">Open</Link>
                        {item.status === 'pending_review' && (
                          <button role="menuitem" type="button" onClick={() => approveContent(item.id)} className="block w-full text-left px-3 py-1.5 text-[12px] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]">Approve</button>
                        )}
                        <button role="menuitem" type="button" onClick={() => requestDelete(item.id)} className="block w-full text-left px-3 py-1.5 text-[12px] text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]">Delete</button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Schedules */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">Schedules</h2>
              <Link href={`/projects/${brandId}/schedules`} className={linkAccent}>Manage →</Link>
            </div>
          </CardHeader>
          <div className="divide-y divide-[var(--border-subtle)]">
            {schedulesError ? (
              <div className="px-5 py-10 text-center text-[13px] text-[var(--status-danger)]">Schedules could not be loaded.</div>
            ) : schedules.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <div className="text-3xl mb-2">⏰</div>
                <div className="text-[13px] text-[var(--text-secondary)]">No schedules configured</div>
                <Link href={`/projects/${brandId}/schedules`} className={`mt-2 inline-block ${linkAccent}`}>Create your first schedule →</Link>
              </div>
            ) : schedules.map((s: any) => (
              <div key={s.id} className={`flex items-center justify-between ${rowPad}`}>
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex items-center justify-center text-[12px] font-medium text-[var(--text-secondary)] capitalize">{s.platform?.charAt(0).toUpperCase()}</span>
                  <div>
                    <p className="text-[13px] font-medium text-[var(--text-primary)] capitalize">{s.platform}</p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">{s.cron_expression} · {s.timezone}</p>
                  </div>
                </div>
                {s.active === false ? (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--bg-surface-2)] text-[var(--text-muted)] border border-[var(--border-subtle)] font-medium">Paused</span>
                ) : (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--status-success-bg)] text-[var(--status-success)] border border-[var(--status-success-border)] font-medium">Active</span>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete content?"
        message="This content item will be permanently deleted. This cannot be undone."
        confirmLabel={busy ? 'Deleting...' : 'Delete'}
        onConfirm={confirmDelete}
        onCancel={() => { if (!busy) setPendingDeleteId(null) }}
      />
    </div>
  )
}
