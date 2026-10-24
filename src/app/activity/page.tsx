'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoActivities } from '@/lib/demo'
import { DemoBanner } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

interface Activity {
  id: string
  brand_id: string | null
  action: string
  actor: string | null
  details: Record<string, unknown>
  created_at: string
}

const actionIcons: Record<string, string> = {
  'project.created': '📁',
  'project.updated': '✏️',
  'project.archived': '📦',
  'content.generated': '✨',
  'content.approved': '✅',
  'content.rejected': '❌',
  'content.revision_requested': '🔄',
  'publish.published': '📤',
  'publish.failed': '⚠️',
  'schedule.created': '⏰',
  'schedule.updated': '⏰',
  'schedule.deleted': '🗑️',
  'prompt.created': '💬',
  'prompt.updated': '💬',
  'template.created': '📋',
  'template.updated': '📋',
  'asset.uploaded': '📎',
  'config.ai.updated': '🤖',
}

export default function ActivityCenter() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const limit = 50

  useEffect(() => {
    loadActivities()
  }, [filter, page])

  const loadActivities = async () => {
    setLoading(true)
    if (!IS_CONFIGURED) {
      const filtered = filter
        ? demoActivities.filter((a) => a.action === filter)
        : demoActivities
      setActivities(filtered)
      setLoading(false)
      return
    }
    try {
      const params = new URLSearchParams()
      if (filter) params.set('action', filter)
      params.set('limit', String(limit))
      params.set('offset', String(page * limit))

      const result = await fetchJson<{ data?: Activity[] }>(
        `${API_URL}/api/activity?${params.toString()}`
      )
      setActivities(result.data || [])
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  const filteredActivities = search
    ? activities.filter(a =>
        a.action.toLowerCase().includes(search.toLowerCase()) ||
        a.actor?.toLowerCase().includes(search.toLowerCase())
      )
    : activities

  const actionTypes = [
    'project.created', 'project.updated', 'project.archived',
    'content.generated', 'content.approved', 'content.rejected',
    'publish.published', 'publish.failed',
    'schedule.created', 'schedule.updated',
    'prompt.created', 'prompt.updated',
    'template.created', 'template.updated',
    'asset.uploaded', 'config.ai.updated',
  ]

  return (
    <div className="space-y-4">
      {!IS_CONFIGURED && <DemoBanner />}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-gray-500 hover:text-gray-700">← Back</Link>
          <h1 className="text-xl font-semibold">Activity Center</h1>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search activities..."
            className="w-full px-3 py-2 border rounded-lg text-sm"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setPage(0) }}
          className="px-3 py-2 border rounded-lg text-sm"
        >
          <option value="">All Actions</option>
          {actionTypes.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Activity List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border p-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-3 bg-gray-100 rounded w-1/4 mt-2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredActivities.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center text-gray-500">
          <div className="text-4xl mb-3">📋</div>
          <div className="font-medium">No activities found</div>
          <div className="text-sm mt-1">Activities will appear here as operations occur</div>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredActivities.map((a) => (
            <div key={a.id} className="bg-white rounded-xl border px-4 py-3 flex items-center gap-3 hover:bg-gray-50">
              <span className="text-xl">{actionIcons[a.action] || '📌'}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{a.action}</div>
                <div className="text-xs text-gray-500">
                  {a.brand_id && (
                    <Link href={`/projects/${a.brand_id}`} className="text-blue-600 hover:underline">
                      Project
                    </Link>
                  )}
                  {a.actor && <span className="ml-2">by {a.actor}</span>}
                </div>
              </div>
              <div className="text-xs text-gray-400 whitespace-nowrap">
                {formatRelative(a.created_at)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredActivities.length === limit && (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1 text-sm bg-gray-100 rounded-lg disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-3 py-1 text-sm text-gray-500">Page {page + 1}</span>
          <button
            onClick={() => setPage(p => p + 1)}
            className="px-3 py-1 text-sm bg-gray-100 rounded-lg"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
