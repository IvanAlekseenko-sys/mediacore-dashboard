'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoContent, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useI18n } from '@/contexts/I18nContext'
import { useToast } from '@/components/Toast'
import { StatusBadge, LifecycleBadge, PipelineProgress, Card, EmptyState, DemoBanner } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

export default function ReviewQueue() {
  const { t } = useI18n()
  const { toast } = useToast()
  const [content, setContent] = useState<any[]>([])
  const [filter, setFilter] = useState('pending_review')
  const [loading, setLoading] = useState(true)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [editingBody, setEditingBody] = useState('')

  const fetchContent = async () => {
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
      const all: any[] = []
      for (const brand of brandsData.data || []) {
        const url = filter === 'all' ? `${API_URL}/api/content/brand/${brand.id}` : `${API_URL}/api/content/brand/${brand.id}?status=${filter}`
        const d = await fetchJson<{ data?: any[] }>(url)
        for (const item of d.data || []) all.push({ ...item, brands: { name: brand.name, slug: brand.slug } })
      }
      setContent(all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()))
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  useEffect(() => { fetchContent() }, [filter])

  const handleApprove = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/content/${id}/approve`, { method: 'POST' })
      fetchContent()
    } catch (e) {
      console.error(e)
    }
  }

  const handleReject = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/content/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'failed' }) })
      fetchContent()
    } catch (e) {
      console.error(e)
    }
  }

  const handleEdit = (item: any) => { setSelectedItem(item); setEditingBody(item.body) }

  const handleSaveEdit = async () => {
    if (!selectedItem) return
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      setSelectedItem(null)
      return
    }
    try {
      await apiRequest(`/api/content/${selectedItem.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body: editingBody }) })
      setSelectedItem(null)
      fetchContent()
    } catch (e) {
      console.error(e)
    }
  }

  const handleRegenerate = async (brandId: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/content/brand/${brandId}/generate-now`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
      fetchContent()
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}
      <div className="flex items-center justify-between">
        <div><h1 className="text-[20px] font-bold text-slate-900">{t('queue.title')}</h1><p className="text-[13px] text-slate-500 mt-0.5">{content.length} items</p></div>
        <div className="flex gap-1.5 bg-slate-100 rounded-lg p-1">
          {['pending_review', 'approved', 'all'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors ${filter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              {f === 'pending_review' ? t('queue.pending') : f === 'approved' ? t('queue.approved') : t('queue.all')}
            </button>
          ))}
        </div>
      </div>

      {loading ? <div className="text-center py-16 text-slate-400 text-[13px]">{t('common.loading')}</div> : content.length === 0 ? (
        <EmptyState icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} title={t('queue.empty')} description={t('queue.emptyDescription')} />
      ) : (
        <div className="space-y-2">
          {content.map((item) => (
            <Card key={item.id} className="p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[12px] font-semibold text-indigo-600">{item.brands?.name}</span>
                    <LifecycleBadge status={item.status} pipelineSteps={item.metadata?.pipeline_steps} />
                    <span className="text-[11px] text-slate-400">{formatRelative(item.created_at)}</span>
                  </div>
                  <p className="text-[13px] text-slate-700 line-clamp-2 mb-1">{item.body}</p>
                  {item.metadata?.pipeline_steps && item.metadata.pipeline_steps.length > 0 && (
                    <PipelineProgress steps={item.metadata.pipeline_steps} compact />
                  )}
                </div>
                <div className="flex items-center gap-1.5 ml-4 flex-shrink-0">
                  {item.status === 'pending_review' && (
                    <>
                      <button onClick={() => handleApprove(item.id)} className="px-2.5 py-1.5 text-[11px] font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">✓ Approve</button>
                      <button onClick={() => handleReject(item.id)} className="px-2.5 py-1.5 text-[11px] font-medium bg-red-100 text-red-700 rounded-lg hover:bg-red-200">✗ Reject</button>
                    </>
                  )}
                  <button onClick={() => handleEdit(item)} className="px-2.5 py-1.5 text-[11px] font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200">Edit</button>
                  <button onClick={() => handleRegenerate(item.brand_id)} className="px-2.5 py-1.5 text-[11px] font-medium bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">Regenerate</button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-[16px] font-semibold">Edit Content</h3>
              <button onClick={() => setSelectedItem(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="p-6">
              <textarea value={editingBody} onChange={(e) => setEditingBody(e.target.value)} rows={10} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setSelectedItem(null)} className="px-4 py-2 text-[13px] font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200">Cancel</button>
                <button onClick={handleSaveEdit} className="px-4 py-2 text-[13px] font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
