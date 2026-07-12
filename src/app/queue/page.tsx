'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { useI18n } from '@/contexts/I18nContext'
import { StatusBadge, Card, EmptyState, DemoBanner } from '@/components/ui'
import { useToast } from '@/components/Toast'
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
    try {
      const brandsData = await fetchJson<{ data?: any[] }>(`${API_URL}/api/projects`)
      const batches = await Promise.all((brandsData.data || []).map(async (brand) => {
        const url = filter === 'all'
          ? `${API_URL}/api/content/brand/${brand.id}`
          : `${API_URL}/api/content/brand/${brand.id}?status=${filter}`
        const response = await fetchJson<{ data?: any[] }>(url)
        return (response.data || []).map((item) => ({ ...item, brands: { name: brand.name, slug: brand.slug } }))
      }))
      setContent(batches.flat().sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()))
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  useEffect(() => { fetchContent() }, [filter])

  const handleApprove = async (id: string) => {
    try {
      await fetchJson(`${API_URL}/api/content/${id}/approve`, { method: 'POST' })
      toast(t('queue.contentApproved'))
      await fetchContent()
    } catch (error) {
      toast(error instanceof Error ? error.message : t('queue.couldNotApprove'), 'error')
    }
  }

  const handleReject = async (id: string) => {
    const reason = window.prompt(t('queue.rejectReason'))
    if (!reason?.trim()) return
    try {
      await fetchJson(`${API_URL}/api/content/${id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: reason.trim() }),
      })
      toast(t('queue.contentRejected'))
      await fetchContent()
    } catch (error) {
      toast(error instanceof Error ? error.message : t('queue.couldNotReject'), 'error')
    }
  }

  const handleEdit = (item: any) => { setSelectedItem(item); setEditingBody(item.body || '') }

  const handleSaveEdit = async () => {
    if (!selectedItem) return
    try {
      await fetchJson(`${API_URL}/api/content/${selectedItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: editingBody }),
      })
      setSelectedItem(null)
      toast(t('queue.contentUpdated'))
      await fetchContent()
    } catch (error) {
      toast(error instanceof Error ? error.message : t('queue.couldNotSave'), 'error')
    }
  }

  const handleRegenerate = async (id: string) => {
    try {
      await fetchJson(`${API_URL}/api/content/${id}/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      toast(t('queue.contentRegenerated'))
      await fetchContent()
    } catch (error) {
      toast(error instanceof Error ? error.message : t('queue.couldNotRegenerate'), 'error')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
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
                    <StatusBadge status={item.status} />
                    <span className="text-[11px] text-slate-400">{formatRelative(item.created_at)}</span>
                  </div>
                  <p className="text-[13px] text-slate-700 line-clamp-2">{item.body}</p>
                </div>
                <div className="flex items-center gap-1.5 ml-4 flex-shrink-0">
                  {item.status === 'pending_review' && (
                    <>
                      <button onClick={() => handleApprove(item.id)} className="px-2.5 py-1.5 text-[11px] font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">{t('actions.approve')}</button>
                      <button onClick={() => handleReject(item.id)} className="px-2.5 py-1.5 text-[11px] font-medium bg-red-100 text-red-700 rounded-lg hover:bg-red-200">{t('actions.reject')}</button>
                    </>
                  )}
                  <button onClick={() => handleEdit(item)} className="px-2.5 py-1.5 text-[11px] font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200">{t('common.edit')}</button>
                  <button onClick={() => handleRegenerate(item.id)} className="px-2.5 py-1.5 text-[11px] font-medium bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">{t('actions.regenerate')}</button>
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
              <h3 className="text-[16px] font-semibold">{t('queue.editContent')}</h3>
              <button onClick={() => setSelectedItem(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="p-6">
              <textarea value={editingBody} onChange={(e) => setEditingBody(e.target.value)} rows={10} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setSelectedItem(null)} className="px-4 py-2 text-[13px] font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200">{t('common.cancel')}</button>
                <button onClick={handleSaveEdit} className="px-4 py-2 text-[13px] font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">{t('actions.saveChanges')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
