'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoContent } from '@/lib/demo'
import { StatusBadge, Card, EmptyState, DemoBanner } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

export default function ReviewQueue() {
  const [content, setContent] = useState<any[]>(IS_CONFIGURED ? [] : demoContent)
  const [filter, setFilter] = useState('pending_review')
  const [loading, setLoading] = useState(IS_CONFIGURED)

  const fetchContent = async () => {
    if (!IS_CONFIGURED) { setLoading(false); return }
    setLoading(true)
    try {
      const brandsData = await fetchJson<{ data?: any[] }>(`${API_URL}/api/brands`)
      const all: any[] = []
      for (const brand of brandsData.data || []) {
        const url = filter === 'all' ? `${API_URL}/api/content/brand/${brand.id}` : `${API_URL}/api/content/brand/${brand.id}?status=${filter}`
        const d = await fetchJson<{ data?: any[] }>(url)
        for (const item of d.data || []) all.push({ ...item, brands: { name: brand.name, slug: brand.slug } })
      }
      setContent(all.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()))
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  useEffect(() => { fetchContent() }, [filter])

  const filtered = filter === 'all' ? content : content.filter(c => c.status === filter)

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[20px] font-bold text-slate-900">Review Queue</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">{filtered.length} items · {filter === 'all' ? 'All statuses' : filter.replace('_', ' ')}</p>
        </div>
        <div className="flex gap-1.5 bg-slate-100 rounded-lg p-1">
          {['pending_review', 'approved', 'all'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn('px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors', filter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700')}>
              {f === 'pending_review' ? 'Pending' : f === 'approved' ? 'Approved' : 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-[13px]">Loading...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          title="All caught up"
          description="No content needs review right now."
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => (
            <Link key={item.id} href={`/projects/${item.brand_id}/content/${item.id}`} className="flex items-center gap-4 bg-white rounded-xl border border-slate-200 p-4 hover:shadow-sm hover:border-slate-300 transition-all group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[12px] font-semibold text-indigo-600">{item.brands?.name}</span>
                  <StatusBadge status={item.status} />
                  <span className="text-[11px] text-slate-400">{formatRelative(item.created_at)}</span>
                </div>
                <p className="text-[13px] text-slate-700 line-clamp-2">{item.body}</p>
              </div>
              <svg className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7" /></svg>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
