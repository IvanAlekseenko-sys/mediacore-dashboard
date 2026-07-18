'use client'

import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, demoContent } from '@/lib/demo'
import { StatusBadge, Card, EmptyState, DemoBanner } from '@/components/ui'
import { formatRelative } from '@/lib/utils'
import { ContentActions } from '@/components/ContentActions'
import { t } from '@/lib/i18n'

export default function ContentList() {
  const params = useParams()
  const searchParams = useSearchParams()
  const brandId = params.id as string
  const [content, setContent] = useState<any[]>([])
  const [brand, setBrand] = useState<any>(null)
  const [filter, setFilter] = useState(searchParams.get('status') || 'all')
  const [loading, setLoading] = useState(true)

  const loadContent = async () => {
    try {
      const [b, c] = await Promise.all([
        fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`),
        fetchJson<{ data?: any[] }>(`${API_URL}/api/content/brand/${brandId}${filter !== 'all' ? `?status=${filter}` : ''}`),
      ])
      setBrand(b.data); setContent(c.data || [])
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  useEffect(() => {
    if (!IS_CONFIGURED) {
      const b = demoBrands.find((x) => x.id === brandId)
      setBrand(b || demoBrands[0])
      setContent(demoContent)
      setLoading(false)
      return
    }
    loadContent()
  }, [brandId, filter])

  const filtered = filter === 'all' ? content : content.filter((c) => c.status === filter)

  const filterLabels: Record<string, string> = {
    all: t('content.all'),
    pending_review: t('content.pendingReview'),
    approved: t('content.approved'),
    published: t('content.published'),
    failed: t('content.failed'),
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      <div className="flex items-center justify-between">
        <div>
          <Link href={`/projects/${brandId}`} className="text-[12px] text-slate-400 hover:text-slate-600 transition-colors">← {brand?.name || 'Project'}</Link>
          <h1 className="text-[20px] font-bold text-slate-900 mt-1">{t('content.title')}</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">{t('common.itemsCount', { count: filtered.length })}</p>
        </div>
      </div>

      <div className="flex gap-1.5 bg-slate-100 rounded-lg p-1 w-fit">
        {['all', 'pending_review', 'approved', 'published', 'failed'].map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn('px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors', filter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700')}>
            {filterLabels[f] || f}
          </button>
        ))}
      </div>

      {filter !== 'all' && (
        <div className="flex items-center gap-2 text-[12px] text-slate-500">
          <span>{t('content.filteredBy')}</span>
          <StatusBadge status={filter} />
          <button onClick={() => setFilter('all')} className="text-indigo-600 hover:text-indigo-700">{t('content.clearFilter')}</button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-[13px]">{t('common.loading')}</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>}
          title={t('content.empty')}
          description={t('content.emptyDescription')}
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((item: any) => (
            <div key={item.id} className="flex items-center gap-4 bg-white rounded-xl border border-slate-200 p-4 hover:shadow-sm hover:border-slate-300 transition-all group">
              <Link href={`/projects/${brandId}/content/${item.id}`} className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <StatusBadge status={item.status} />
                  <span className="text-[11px] text-slate-400">{formatRelative(item.created_at)}</span>
                </div>
                <p className="text-[13px] text-slate-700 line-clamp-2">{item.body}</p>
              </Link>
              <ContentActions contentId={item.id} brandId={brandId} status={item.status} onAction={loadContent} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
