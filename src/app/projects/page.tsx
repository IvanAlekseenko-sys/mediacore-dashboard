'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useI18n } from '@/contexts/I18nContext'
import { useToast } from '@/components/Toast'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { EmptyState, DemoBanner, LoadingCard } from '@/components/ui'

type PendingAction = { type: 'archive' | 'delete'; id: string; name: string } | null

export default function ProjectsList() {
  const { t } = useI18n()
  const { toast } = useToast()
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actionMenu, setActionMenu] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<PendingAction>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      setProjects(demoBrands)
      setLoading(false)
      return
    }
    fetchJson<{ data?: any[] }>(`${API_URL}/api/projects`)
      .then((d) => setProjects(d.data || []))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false))
  }, [])

  // Close the open action menu on Escape
  useEffect(() => {
    if (!actionMenu) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActionMenu(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [actionMenu])

  const requestAction = (type: 'archive' | 'delete', id: string, name: string) => {
    setActionMenu(null)
    setPendingAction({ type, id, name })
  }

  const confirmPendingAction = async () => {
    if (!pendingAction || busy) return
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      setPendingAction(null)
      return
    }
    const { type, id, name } = pendingAction
    setBusy(true)
    try {
      if (type === 'archive') {
        await apiRequest(`/api/projects/${id}/archive`, { method: 'POST' })
        setProjects((prev) => prev.filter((p) => p.id !== id))
        toast(`"${name}" archived`)
      } else {
        await apiRequest(`/api/projects/${id}`, { method: 'DELETE' })
        setProjects((prev) => prev.filter((p) => p.id !== id))
        toast(`"${name}" deleted`)
      }
    } catch (e) {
      // apiRequest already surfaces an error toast; UI state is left unchanged on failure
      console.error(e)
    } finally {
      setBusy(false)
      setPendingAction(null)
    }
  }

  const handleDuplicate = async (id: string) => {
    setActionMenu(null)
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      const result = await fetchJson<{ data?: any }>(`${API_URL}/api/projects/${id}/duplicate`, { method: 'POST' })
      if (result.data) {
        setProjects((prev) => [...prev, result.data])
        toast('Project duplicated')
      }
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-[var(--text-primary)]">{t('projects.title')}</h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
            {projects.length} project{projects.length !== 1 ? 's' : ''}
            {!IS_CONFIGURED && <span className="text-[var(--status-warning)]"> · sample data</span>}
          </p>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex items-center gap-2 px-[var(--density-btn-md-px)] py-[var(--density-btn-md-py)] bg-gradient-to-r from-blue-600 to-cyan-600 text-white border border-cyan-400/30 hover:from-blue-500 hover:to-cyan-500 shadow-[var(--glow-blue)] rounded-lg text-[13px] font-medium transition-all"
        >
          + {t('projects.newProject')}
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <LoadingCard key={i} />)}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" /></svg>} title={t('projects.empty')} description={t('projects.emptyDescription')} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <div key={project.id} className="group relative">
              <Link
                href={`/projects/${project.id}`}
                className="mc-card block bg-[var(--bg-surface-1)] rounded-xl border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-[var(--density-card-pad)] hover:border-[var(--accent-cyan-border)] hover:shadow-[var(--glow-cyan)] transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: (project.branding?.primary || '#06b6d4') + '20' }}>
                    <span className="font-semibold text-sm" style={{ color: project.branding?.primary || '#06b6d4' }}>{project.name?.charAt(0)}</span>
                  </div>
                  <span className={`mr-9 text-[11px] font-medium px-2 py-0.5 rounded-full border ${project.active ? 'bg-[var(--status-success-bg)] text-[var(--status-success)] border-[var(--status-success-border)]' : 'bg-[var(--bg-surface-2)] text-[var(--text-muted)] border-[var(--border-subtle)]'}`}>
                    {project.active ? t('projects.active') : t('projects.paused')}
                  </span>
                </div>
                <h3 className="text-[14px] font-semibold text-[var(--text-primary)] mb-1">{project.name}</h3>
                <p className="text-[12px] text-[var(--text-secondary)] mb-3 line-clamp-2">{project.description || project.config?.content?.niche || 'No description'}</p>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                  {project.config?.publishing?.platforms?.filter((p: any) => p.enabled).map((p: any) => (
                    <span key={p.id} className="px-2 py-0.5 bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] rounded-md capitalize">{p.id}</span>
                  ))}
                </div>
              </Link>
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                  type="button"
                  aria-label={`Actions for ${project.name}`}
                  aria-haspopup="menu"
                  aria-expanded={actionMenu === project.id}
                  onClick={(e) => { e.preventDefault(); setActionMenu(actionMenu === project.id ? null : project.id) }}
                  className="w-7 h-7 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan-border)]"
                >
                  ⋯
                </button>
                {actionMenu === project.id && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setActionMenu(null)} />
                    <div role="menu" className="absolute right-0 top-full mt-1 w-44 bg-[var(--bg-surface-1)] rounded-xl shadow-[var(--shadow-elevated)] border border-[var(--border-default)] py-1 z-50">
                      <Link role="menuitem" href={`/projects/${project.id}/settings`} className="block px-3 py-2 text-[13px] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]" onClick={() => setActionMenu(null)}>Settings</Link>
                      <button role="menuitem" type="button" onClick={() => handleDuplicate(project.id)} className="w-full px-3 py-2 text-left text-[13px] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]">Duplicate</button>
                      <button role="menuitem" type="button" onClick={() => requestAction('archive', project.id, project.name)} className="w-full px-3 py-2 text-left text-[13px] text-[var(--status-warning)] hover:bg-[var(--status-warning-bg)]">Archive</button>
                      <button role="menuitem" type="button" onClick={() => requestAction('delete', project.id, project.name)} className="w-full px-3 py-2 text-left text-[13px] text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]">Delete</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={pendingAction?.type === 'archive'}
        title="Archive project?"
        message={`"${pendingAction?.name ?? ''}" will be deactivated and removed from this list.`}
        confirmLabel={busy ? 'Archiving...' : 'Archive'}
        confirmColor="bg-amber-600 hover:bg-amber-500"
        onConfirm={confirmPendingAction}
        onCancel={() => { if (!busy) setPendingAction(null) }}
      />
      <ConfirmDialog
        open={pendingAction?.type === 'delete'}
        title="Delete project?"
        message={`"${pendingAction?.name ?? ''}" will be permanently deleted. This cannot be undone.`}
        confirmLabel={busy ? 'Deleting...' : 'Delete'}
        onConfirm={confirmPendingAction}
        onCancel={() => { if (!busy) setPendingAction(null) }}
      />
    </div>
  )
}
