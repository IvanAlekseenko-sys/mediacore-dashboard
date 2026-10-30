'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, demoContent, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { StatusBadge, Card, EmptyState, ErrorState, DemoBanner, LoadingCard } from '@/components/ui'
import { useToast } from '@/components/Toast'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { formatRelative } from '@/lib/utils'

export type ContentStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'revision'
  | 'publishing'
  | 'published'
  | 'failed'

interface ContentItem {
  id: string
  brand_id: string
  type?: string
  status: ContentStatus
  title?: string | null
  body?: string | null
  metadata?: {
    topic?: string
    aiProvider?: string
    aiModel?: string
    tokens?: { input: number; output: number }
    prompt?: string
    [key: string]: unknown
  }
  review_notes?: string | null
  rejection_reason?: string | null
  created_at: string
  updated_at?: string
  brands?: { name: string; slug: string }
}

const CANONICAL_STATUSES: { key: 'all' | ContentStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending_review', label: 'Pending Review' },
  { key: 'draft', label: 'Draft' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'revision', label: 'Revision' },
  { key: 'publishing', label: 'Publishing' },
  { key: 'published', label: 'Published' },
  { key: 'failed', label: 'Failed' },
]

type SortField = 'created_desc' | 'created_asc' | 'title_asc' | 'status_asc'
type ViewMode = 'list' | 'grid'

const PAGE_SIZE = 10

export default function ContentList() {
  const params = useParams()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const brandId = params.id as string

  const [content, setContent] = useState<ContentItem[]>([])
  const [brand, setBrand] = useState<{ id: string; name: string; slug?: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | ContentStatus>(
    (searchParams.get('status') as ContentStatus) || 'all'
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [sortField, setSortField] = useState<SortField>('created_desc')
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [currentPage, setCurrentPage] = useState(1)

  // Selection & Bulk actions
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkActionBusy, setBulkActionBusy] = useState(false)
  const [confirmBulkDeleteOpen, setConfirmBulkDeleteOpen] = useState(false)

  // Single actions
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)
  const [itemToDelete, setItemToDelete] = useState<ContentItem | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    if (!IS_CONFIGURED) {
      const b = demoBrands.find((x) => x.id === brandId)
      setBrand(b || demoBrands[0])
      // Filter demo items by brand or supply brand-scoped items
      const brandItems = demoContent.filter((c) => c.brand_id === brandId)
      setContent((brandItems.length > 0 ? brandItems : demoContent) as ContentItem[])
      setLoading(false)
      return
    }

    try {
      const [brandRes, contentRes] = await Promise.all([
        fetchJson<{ data?: { id: string; name: string; slug?: string } }>(`${API_URL}/api/brands/${brandId}`),
        fetchJson<{ data?: ContentItem[] }>(`${API_URL}/api/content/brand/${brandId}`),
      ])
      if (brandRes.data) {
        setBrand(brandRes.data)
      } else {
        setBrand({ id: brandId, name: 'Project' })
      }
      setContent(contentRes.data || [])
    } catch (err) {
      console.error(err)
      setLoadError(err instanceof Error ? err.message : 'Failed to load content')
    } finally {
      setLoading(false)
    }
  }, [brandId])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Reset pagination & selection when filter or search changes
  useEffect(() => {
    setCurrentPage(1)
    setSelectedIds(new Set())
  }, [filter, searchQuery])

  // Close menus on Escape
  useEffect(() => {
    if (!activeMenuId) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMenuId(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeMenuId])

  // Filtering, Searching, Sorting
  const filteredAndSorted = useMemo(() => {
    let result = [...content]

    // 1. Status Filter
    if (filter !== 'all') {
      result = result.filter((item) => item.status === filter)
    }

    // 2. Search Query (matches body, title, or metadata topic)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim()
      result = result.filter((item) => {
        const bodyMatch = item.body?.toLowerCase().includes(query)
        const titleMatch = item.title?.toLowerCase().includes(query)
        const topicMatch = item.metadata?.topic?.toLowerCase().includes(query)
        return Boolean(bodyMatch || titleMatch || topicMatch)
      })
    }

    // 3. Client-side Sort
    result.sort((a, b) => {
      if (sortField === 'created_desc') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
      if (sortField === 'created_asc') {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      }
      if (sortField === 'title_asc') {
        const titleA = a.title || a.body || ''
        const titleB = b.title || b.body || ''
        return titleA.localeCompare(titleB)
      }
      if (sortField === 'status_asc') {
        return a.status.localeCompare(b.status)
      }
      return 0
    })

    return result
  }, [content, filter, searchQuery, sortField])

  // Pagination calculation
  const totalItems = filteredAndSorted.length
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredAndSorted.slice(start, start + PAGE_SIZE)
  }, [filteredAndSorted, currentPage])

  // Selection handlers
  const handleToggleSelectAll = () => {
    if (selectedIds.size === paginatedItems.length && paginatedItems.length > 0) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(paginatedItems.map((item) => item.id)))
    }
  }

  const handleToggleSelectItem = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  // Single Item Delete
  const handleSingleDelete = async () => {
    if (!itemToDelete) return
    const id = itemToDelete.id
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      setItemToDelete(null)
      return
    }

    try {
      await apiRequest(`/api/content/${id}`, { method: 'DELETE' })
      setContent((prev) => prev.filter((item) => item.id !== id))
      setSelectedIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      toast('Content deleted successfully')
    } catch (err) {
      console.error(err)
    } finally {
      setItemToDelete(null)
    }
  }

  // Bulk Delete
  const handleBulkDelete = async () => {
    if (selectedIds.size === 0 || bulkActionBusy) return
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      setConfirmBulkDeleteOpen(false)
      return
    }

    setBulkActionBusy(true)
    const ids = Array.from(selectedIds)
    try {
      await apiRequest('/api/content/bulk/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
      })
      setContent((prev) => prev.filter((item) => !selectedIds.has(item.id)))
      setSelectedIds(new Set())
      toast(`Deleted ${ids.length} items`)
    } catch (err) {
      console.error(err)
    } finally {
      setBulkActionBusy(false)
      setConfirmBulkDeleteOpen(false)
    }
  }

  // Single Item Status Action (Approve)
  const handleApprove = async (item: ContentItem) => {
    setActiveMenuId(null)
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }

    try {
      await apiRequest(`/api/content/${item.id}/approve`, { method: 'POST' })
      setContent((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, status: 'approved' } : c))
      )
      toast('Content approved')
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            href={`/projects/${brandId}`}
            className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-1 mb-1"
          >
            ← {brand?.name || 'Project'}
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-[20px] font-bold text-[var(--text-primary)]">Content Library</h1>
            {!IS_CONFIGURED && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--accent-cyan-bg)] text-[var(--accent-cyan-bright)] border border-[var(--accent-cyan-border)]">
                Demo
              </span>
            )}
          </div>
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} found
            {filter !== 'all' && ` (filtered by ${filter})`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/projects/${brandId}/content/new`}
            className="px-3.5 py-2 rounded-lg text-[13px] font-medium bg-[var(--accent-cyan-bright)] text-slate-950 hover:opacity-95 transition-opacity shadow-sm flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[var(--border-focus)]"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Generate Content
          </Link>
        </div>
      </div>

      {/* Controls: Search, Status Filter, Sort, View Mode */}
      <div className="space-y-3 bg-[var(--bg-surface-1)] p-3.5 rounded-xl border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-md">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search content by title, body, or topic..."
              className="w-full pl-9 pr-3 py-1.5 text-[13px] rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Sort Dropdown */}
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              className="px-2.5 py-1.5 text-[12px] rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] focus:outline-none focus:border-[var(--border-focus)] transition-colors cursor-pointer"
            >
              <option value="created_desc">Newest first</option>
              <option value="created_asc">Oldest first</option>
              <option value="title_asc">Title (A-Z)</option>
              <option value="status_asc">Status</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md text-[12px] transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[var(--bg-surface-1)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                }`}
                title="List View"
                aria-label="List View"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md text-[12px] transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[var(--bg-surface-1)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                }`}
                title="Grid View"
                aria-label="Grid View"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 pt-0.5 scrollbar-none">
          {CANONICAL_STATUSES.map((tab) => {
            const count =
              tab.key === 'all'
                ? content.length
                : content.filter((item) => item.status === tab.key).length

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap transition-colors ${
                  filter === tab.key
                    ? 'bg-[var(--accent-cyan-bg)] text-[var(--accent-cyan-bright)] border border-[var(--accent-cyan-border)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] border border-transparent'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    filter === tab.key
                      ? 'bg-[var(--accent-cyan-bright)] text-slate-950 font-bold'
                      : 'bg-[var(--bg-surface-2)] text-[var(--text-muted)]'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium text-[var(--text-primary)]">
              {selectedIds.size} {selectedIds.size === 1 ? 'item' : 'items'} selected
            </span>
            <button
              onClick={() => setSelectedIds(new Set())}
              className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] ml-2"
            >
              Clear selection
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmBulkDeleteOpen(true)}
              disabled={bulkActionBusy}
              className="px-3 py-1.5 text-[12px] font-medium rounded-lg bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-[var(--status-danger-border)] hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Content Presentation */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <LoadingCard key={i} />
          ))}
        </div>
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={loadData} />
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          icon={
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          }
          title={searchQuery || filter !== 'all' ? 'No matching content' : 'No content yet'}
          description={
            searchQuery || filter !== 'all'
              ? 'Try clearing your search query or changing status filters.'
              : 'Generate your first piece of content or import templates for this project.'
          }
          action={
            <Link
              href={`/projects/${brandId}/content/new`}
              className="px-3.5 py-1.5 rounded-lg text-[13px] font-medium bg-[var(--accent-cyan-bright)] text-slate-950 hover:opacity-95 transition-opacity inline-flex items-center gap-1.5"
            >
              Generate Content
            </Link>
          }
        />
      ) : viewMode === 'list' ? (
        /* List View */
        <div className="space-y-2">
          {/* List Header with Select All */}
          <div className="flex items-center gap-3 px-4 py-2 text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
            <input
              type="checkbox"
              checked={selectedIds.size === paginatedItems.length && paginatedItems.length > 0}
              onChange={handleToggleSelectAll}
              className="rounded border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-cyan-600 focus:ring-0 cursor-pointer"
              aria-label="Select all on this page"
            />
            <span className="flex-1">Content / Title</span>
            <span className="w-32 hidden sm:block">Status</span>
            <span className="w-28 hidden md:block">Created</span>
            <span className="w-12 text-right">Actions</span>
          </div>

          {paginatedItems.map((item) => {
            const isSelected = selectedIds.has(item.id)
            const isMenuOpen = activeMenuId === item.id

            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 bg-[var(--bg-surface-1)] rounded-xl border p-3.5 transition-all group ${
                  isSelected
                    ? 'border-[var(--accent-cyan-border)] bg-[var(--accent-cyan-bg)]/30'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border-default)] hover:shadow-[var(--shadow-card)]'
                }`}
              >
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleToggleSelectItem(item.id)}
                  className="rounded border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-cyan-600 focus:ring-0 cursor-pointer"
                  aria-label={`Select item ${item.id}`}
                />

                {/* Main Content link */}
                <Link
                  href={`/projects/${brandId}/content/${item.id}`}
                  className="flex-1 min-w-0 pr-2 focus-visible:outline-2 focus-visible:outline-[var(--border-focus)] rounded"
                >
                  <div className="flex items-center gap-2 mb-1 sm:hidden">
                    <StatusBadge status={item.status} />
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {formatRelative(item.created_at)}
                    </span>
                  </div>
                  {item.title ? (
                    <h3 className="text-[13px] font-semibold text-[var(--text-primary)] truncate mb-0.5">
                      {item.title}
                    </h3>
                  ) : null}
                  <p className="text-[13px] text-[var(--text-secondary)] line-clamp-2">
                    {item.body || 'No text content available'}
                  </p>
                  {item.metadata?.topic && (
                    <span className="inline-block mt-1 text-[11px] text-[var(--text-muted)] bg-[var(--bg-surface-2)] px-2 py-0.5 rounded border border-[var(--border-subtle)]">
                      Topic: {item.metadata.topic}
                    </span>
                  )}
                </Link>

                {/* Status Column (Desktop) */}
                <div className="w-32 hidden sm:block">
                  <StatusBadge status={item.status} />
                </div>

                {/* Date Column (Desktop) */}
                <div className="w-28 hidden md:block text-[12px] text-[var(--text-muted)]">
                  {formatRelative(item.created_at)}
                </div>

                {/* Actions Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setActiveMenuId(isMenuOpen ? null : item.id)}
                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--border-focus)]"
                    aria-label="Actions menu"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                    </svg>
                  </button>

                  {isMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setActiveMenuId(null)}
                      />
                      <div className="absolute right-0 top-full mt-1 w-44 bg-[var(--bg-surface-1)] rounded-lg shadow-xl border border-[var(--border-default)] z-50 py-1 text-[12px]">
                        <Link
                          href={`/projects/${brandId}/content/${item.id}`}
                          onClick={() => setActiveMenuId(null)}
                          className="block px-3 py-1.5 text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
                        >
                          Open in Studio
                        </Link>
                        {item.status === 'pending_review' && (
                          <button
                            type="button"
                            onClick={() => handleApprove(item)}
                            className="block w-full text-left px-3 py-1.5 text-[var(--accent-cyan-bright)] hover:bg-[var(--bg-surface-2)]"
                          >
                            Approve
                          </button>
                        )}
                        <div className="border-t border-[var(--border-subtle)] my-1" />
                        <button
                          type="button"
                          onClick={() => {
                            setActiveMenuId(null)
                            setItemToDelete(item)
                          }}
                          className="block w-full text-left px-3 py-1.5 text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedItems.map((item) => {
            const isSelected = selectedIds.has(item.id)
            const isMenuOpen = activeMenuId === item.id

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between bg-[var(--bg-surface-1)] rounded-xl border p-4 transition-all ${
                  isSelected
                    ? 'border-[var(--accent-cyan-border)] bg-[var(--accent-cyan-bg)]/30'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border-default)] hover:shadow-[var(--shadow-card)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectItem(item.id)}
                        className="rounded border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-cyan-600 focus:ring-0 cursor-pointer"
                        aria-label={`Select item ${item.id}`}
                      />
                      <StatusBadge status={item.status} />
                    </div>

                    {/* Actions Menu */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setActiveMenuId(isMenuOpen ? null : item.id)}
                        className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
                        aria-label="Actions"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                        </svg>
                      </button>

                      {isMenuOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setActiveMenuId(null)}
                          />
                          <div className="absolute right-0 top-full mt-1 w-44 bg-[var(--bg-surface-1)] rounded-lg shadow-xl border border-[var(--border-default)] z-50 py-1 text-[12px]">
                            <Link
                              href={`/projects/${brandId}/content/${item.id}`}
                              onClick={() => setActiveMenuId(null)}
                              className="block px-3 py-1.5 text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
                            >
                              Open in Studio
                            </Link>
                            {item.status === 'pending_review' && (
                              <button
                                type="button"
                                onClick={() => handleApprove(item)}
                                className="block w-full text-left px-3 py-1.5 text-[var(--accent-cyan-bright)] hover:bg-[var(--bg-surface-2)]"
                              >
                                Approve
                              </button>
                            )}
                            <div className="border-t border-[var(--border-subtle)] my-1" />
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null)
                                setItemToDelete(item)
                              }}
                              className="block w-full text-left px-3 py-1.5 text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/projects/${brandId}/content/${item.id}`}
                    className="block group focus-visible:outline-2 focus-visible:outline-[var(--border-focus)] rounded"
                  >
                    {item.title ? (
                      <h3 className="text-[14px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan-bright)] transition-colors line-clamp-1 mb-1">
                        {item.title}
                      </h3>
                    ) : null}
                    <p className="text-[13px] text-[var(--text-secondary)] line-clamp-3 mb-3">
                      {item.body || 'No text content available'}
                    </p>
                  </Link>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>{item.type || 'carousel'}</span>
                  <span>{formatRelative(item.created_at)}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {!loading && !loadError && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)] text-[12px] text-[var(--text-secondary)]">
          <div>
            Showing {(currentPage - 1) * PAGE_SIZE + 1} to{' '}
            {Math.min(currentPage * PAGE_SIZE, totalItems)} of {totalItems} items
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1
              if (
                p === 1 ||
                p === totalPages ||
                (p >= currentPage - 1 && p <= currentPage + 1)
              ) {
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setCurrentPage(p)}
                    className={`w-7 h-7 rounded text-[12px] font-medium transition-colors ${
                      currentPage === p
                        ? 'bg-[var(--accent-cyan-bg)] text-[var(--accent-cyan-bright)] border border-[var(--accent-cyan-border)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]'
                    }`}
                  >
                    {p}
                  </button>
                )
              }
              if (p === currentPage - 2 || p === currentPage + 2) {
                return (
                  <span key={p} className="px-1 text-[var(--text-muted)]">
                    ...
                  </span>
                )
              }
              return null
            })}
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Confirm Single Delete Dialog */}
      <ConfirmDialog
        open={Boolean(itemToDelete)}
        title="Delete Content"
        message="Are you sure you want to permanently delete this content item? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="bg-rose-600 hover:bg-rose-500"
        onConfirm={handleSingleDelete}
        onCancel={() => setItemToDelete(null)}
      />

      {/* Confirm Bulk Delete Dialog */}
      <ConfirmDialog
        open={confirmBulkDeleteOpen}
        title="Delete Selected Content"
        message={`Are you sure you want to delete ${selectedIds.size} selected ${
          selectedIds.size === 1 ? 'item' : 'items'
        }? This action cannot be undone.`}
        confirmLabel={`Delete ${selectedIds.size} ${selectedIds.size === 1 ? 'Item' : 'Items'}`}
        confirmColor="bg-rose-600 hover:bg-rose-500"
        onConfirm={handleBulkDelete}
        onCancel={() => setConfirmBulkDeleteOpen(false)}
      />
    </div>
  )
}
