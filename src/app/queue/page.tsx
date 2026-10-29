'use client'

import { Suspense, useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoContent, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useI18n } from '@/contexts/I18nContext'
import { useToast } from '@/components/Toast'
import { LifecycleBadge, PipelineProgress, Card, EmptyState, DemoBanner, LoadingCard } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

const FILTERS = [
  { id: 'pending_review', labelKey: 'queue.pending', fallback: 'Pending' },
  { id: 'approved', labelKey: 'queue.approved', fallback: 'Approved' },
  { id: 'failed', labelKey: 'content.failed', fallback: 'Failed' },
  { id: 'all', labelKey: 'queue.all', fallback: 'All' },
]

function ReviewQueueContent() {
  const { t } = useI18n()
  const { toast } = useToast()
  const searchParams = useSearchParams()

  const initialStatus = searchParams.get('status')
  const defaultFilter = initialStatus && ['pending_review', 'approved', 'failed', 'all'].includes(initialStatus)
    ? initialStatus
    : 'pending_review'

  const [content, setContent] = useState<any[]>([])
  const [filter, setFilter] = useState(defaultFilter)
  const [loading, setLoading] = useState(true)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [editingBody, setEditingBody] = useState('')
  const [busyActionId, setBusyActionId] = useState<string | null>(null)

  const previousFocusRef = useRef<HTMLElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  // Sync filter when searchParams change externally (e.g. navigation from Mission Control)
  useEffect(() => {
    const statusParam = searchParams.get('status')
    if (statusParam && ['pending_review', 'approved', 'failed', 'all'].includes(statusParam)) {
      setFilter(statusParam)
    }
  }, [searchParams])

  const fetchContent = useCallback(async () => {
    setLoading(true)
    if (!IS_CONFIGURED) {
      const filtered =
        filter === 'all'
          ? demoContent
          : demoContent.filter((item) => item.status === filter)
      setContent(
        [...filtered].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
      )
      setLoading(false)
      return
    }

    try {
      const brandsData = await fetchJson<{ data?: any[] }>(`${API_URL}/api/projects`)
      const brands = brandsData.data || []

      // Fetch per-brand content concurrently with Promise.allSettled for bounded parallelism & resilience
      const results = await Promise.allSettled(
        brands.map(async (brand) => {
          const url =
            filter === 'all'
              ? `${API_URL}/api/content/brand/${brand.id}`
              : `${API_URL}/api/content/brand/${brand.id}?status=${filter}`
          const d = await fetchJson<{ data?: any[] }>(url)
          return (d.data || []).map((item) => ({
            ...item,
            brands: { name: brand.name, slug: brand.slug },
          }))
        })
      )

      const all: any[] = []
      for (const res of results) {
        if (res.status === 'fulfilled') {
          all.push(...res.value)
        } else {
          console.error('Failed to fetch content for a project in queue:', res.reason)
        }
      }

      setContent(all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()))
    } catch (e) {
      console.error('Failed to load review queue:', e)
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    fetchContent()
  }, [fetchContent])

  // Edit Modal keyboard Escape listener
  useEffect(() => {
    if (!selectedItem) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setSelectedItem(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedItem])

  // Edit Modal focus trap & restoration
  useEffect(() => {
    if (selectedItem) {
      previousFocusRef.current = document.activeElement as HTMLElement | null
      const timer = setTimeout(() => textareaRef.current?.focus(), 50)
      return () => clearTimeout(timer)
    } else if (previousFocusRef.current && document.contains(previousFocusRef.current)) {
      previousFocusRef.current.focus()
      previousFocusRef.current = null
    }
  }, [selectedItem])

  const handleApprove = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (busyActionId) return
    setBusyActionId(id)
    try {
      await apiRequest(`/api/content/${id}/approve`, { method: 'POST' })
      toast('Content approved', 'success')
      await fetchContent()
    } catch (e) {
      console.error(e)
    } finally {
      setBusyActionId(null)
    }
  }

  const handleReject = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (busyActionId) return
    setBusyActionId(id)
    try {
      await apiRequest(`/api/content/${id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Rejected from review queue' }),
      })
      toast('Content marked as rejected', 'info')
      await fetchContent()
    } catch (e) {
      console.error(e)
    } finally {
      setBusyActionId(null)
    }
  }

  const handleEdit = (item: any) => {
    setSelectedItem(item)
    setEditingBody(item.body || '')
  }

  const handleSaveEdit = async () => {
    if (!selectedItem) return
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      setSelectedItem(null)
      return
    }
    const id = selectedItem.id
    setBusyActionId(id)
    try {
      await apiRequest(`/api/content/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: editingBody }),
      })
      toast('Content updated successfully', 'success')
      setSelectedItem(null)
      await fetchContent()
    } catch (e) {
      console.error(e)
    } finally {
      setBusyActionId(null)
    }
  }

  const handleRegenerate = async (brandId: string, itemId: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (busyActionId) return
    setBusyActionId(itemId)
    try {
      await apiRequest(`/api/content/brand/${brandId}/generate-now`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      toast('Content generation queued', 'success')
      await fetchContent()
    } catch (e) {
      console.error(e)
    } finally {
      setBusyActionId(null)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold text-[var(--text-primary)]">{t('queue.title')}</h1>
          <p className="text-[13px] text-[var(--text-muted)] mt-0.5">{content.length} items</p>
        </div>
        <div className="flex gap-1 bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-xl p-1 overflow-x-auto">
          {FILTERS.map((f) => {
            const isActive = filter === f.id
            const label = t(f.labelKey) || f.fallback
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] font-semibold shadow-xs border border-[var(--accent-cyan)]/30'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Content List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <LoadingCard key={i} />
          ))}
        </div>
      ) : content.length === 0 ? (
        <EmptyState
          icon={
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          title={t('queue.empty') || 'All caught up!'}
          description={t('queue.emptyDescription') || 'No items require review in this status filter.'}
        />
      ) : (
        <div className="space-y-3">
          {content.map((item) => {
            const isBusy = busyActionId === item.id
            return (
              <Card key={item.id} className="p-4 hover:shadow-xs transition-shadow border border-[var(--border-default)]">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-[12px] font-semibold text-[var(--accent-cyan)]">{item.brands?.name}</span>
                      <LifecycleBadge status={item.status} pipelineSteps={item.metadata?.pipeline_steps} />
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">{formatRelative(item.created_at)}</span>
                    </div>
                    <p className="text-[13px] text-[var(--text-primary)] line-clamp-3 mb-2">{item.body}</p>
                    {item.metadata?.pipeline_steps && item.metadata.pipeline_steps.length > 0 && (
                      <PipelineProgress steps={item.metadata.pipeline_steps} compact />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 flex-shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[var(--border-subtle)]">
                    {item.status === 'pending_review' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleApprove(item.id)}
                          disabled={isBusy}
                          className="px-3 py-1.5 text-[12px] font-medium bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/25 border border-[var(--accent-cyan)]/30 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        >
                          ✓ Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReject(item.id)}
                          disabled={isBusy}
                          className="px-3 py-1.5 text-[12px] font-medium bg-[var(--accent-rose)]/15 text-[var(--accent-rose)] hover:bg-[var(--accent-rose)]/25 border border-[var(--accent-rose)]/30 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        >
                          ✗ Reject
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      disabled={isBusy}
                      className="px-3 py-1.5 text-[12px] font-medium bg-[var(--bg-surface-2)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-3)] border border-[var(--border-default)] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Edit
                    </button>
                    {item.brand_id && (
                      <button
                        type="button"
                        onClick={() => handleRegenerate(item.brand_id, item.id)}
                        disabled={isBusy}
                        className="px-3 py-1.5 text-[12px] font-medium bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-3)] border border-[var(--border-default)] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Regenerate
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Accessible Edit Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] backdrop-blur-xs px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedItem(null)
          }}
        >
          <div
            className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-2xl shadow-[var(--shadow-elevated)] w-full max-w-2xl max-h-[85vh] overflow-hidden animate-fade-in flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-default)]">
              <div>
                <h3 id="edit-modal-title" className="text-[16px] font-semibold text-[var(--text-primary)]">
                  Edit Content
                </h3>
                <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                  {selectedItem.brands?.name || 'Project content item'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <label htmlFor="edit-content-textarea" className="block text-[12px] font-medium text-[var(--text-secondary)]">
                Content Body
              </label>
              <textarea
                id="edit-content-textarea"
                ref={textareaRef}
                value={editingBody}
                onChange={(e) => setEditingBody(e.target.value)}
                rows={9}
                className="w-full px-3 py-2 bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-lg text-[13px] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-cyan)] focus:ring-1 focus:ring-[var(--accent-cyan)] transition-colors resize-none font-mono"
                placeholder="Enter content body..."
              />
              <div className="flex justify-end items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 text-[13px] font-medium text-[var(--text-secondary)] bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-lg hover:bg-[var(--bg-surface-3)] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={busyActionId === selectedItem.id}
                  className="px-5 py-2 text-[13px] font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-teal-400 rounded-lg hover:brightness-110 shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {busyActionId === selectedItem.id ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ReviewQueue() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-fade-in">
          <LoadingCard />
          <LoadingCard />
        </div>
      }
    >
      <ReviewQueueContent />
    </Suspense>
  )
}
