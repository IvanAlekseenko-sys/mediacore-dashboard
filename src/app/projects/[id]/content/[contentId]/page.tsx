'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, demoContent } from '@/lib/demo'
import { StatusBadge, Button, DemoBanner } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

export default function ContentEditor() {
  const params = useParams()
  const router = useRouter()
  const brandId = params.id as string
  const contentId = params.contentId as string

  const [content, setContent] = useState<any>(null)
  const [brand, setBrand] = useState<any>(null)
  const [body, setBody] = useState('')
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      const b = demoBrands.find((x) => x.id === brandId)
      const c = demoContent.find((x) => x.id === contentId) || demoContent[0]
      setBrand(b || demoBrands[0])
      setContent(c)
      setBody(c.body)
      setLoading(false)
      return
    }
    const f = async () => {
      try {
        const [c, b] = await Promise.all([
          fetchJson<{ data?: any }>(`${API_URL}/api/content/${contentId}`),
          fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`),
        ])
        setContent(c.data); setBrand(b.data); setBody(c.data?.body || ''); setTitle(c.data?.title || '')
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }
    f()
  }, [contentId, brandId])

  const save = async () => { setSaving(true); try { await fetch(`${API_URL}/api/content/${contentId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, body }) }) } finally { setSaving(false) } }
  const approve = async () => { await fetch(`${API_URL}/api/content/${contentId}/approve`, { method: 'POST' }); router.push(`/projects/${brandId}/content`) }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-[13px]">Loading...</div>

  return (
    <div className="space-y-5 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/projects/${brandId}/content`} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 19l-7-7 7-7" /></svg>
          </Link>
          <div>
            <div className="text-[12px] text-slate-400">{brand?.name || 'Project'}</div>
            <div className="flex items-center gap-2 mt-0.5">
              <StatusBadge status={content?.status || 'draft'} />
              <span className="text-[11px] text-slate-400">{formatRelative(content?.created_at)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Draft'}</Button>
          {content?.status === 'pending_review' && (
            <Button onClick={approve}>Approve & Queue</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional title..." className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Content</label>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={14} className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] leading-relaxed outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none transition-shadow" />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{body.length} characters</span>
              {body.length > 2200 && <span className="text-rose-500 font-medium">Exceeds Instagram limit</span>}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100">
              <span className="text-[12px] font-medium text-slate-600">Preview</span>
            </div>
            <div className="aspect-square bg-slate-50 flex items-center justify-center text-slate-300">
              <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <p className="text-[13px] text-slate-700 whitespace-pre-wrap leading-relaxed">{body || <span className="text-slate-400 italic">Start typing to see preview...</span>}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
            <div className="px-5 py-3">
              <span className="text-[12px] font-medium text-slate-600">Platform Limits</span>
            </div>
            <div className="px-5 py-3 flex items-center justify-between">
              <span className="text-[13px] text-slate-600">Instagram caption</span>
              <span className={`text-[12px] font-medium ${body.length > 2200 ? 'text-rose-500' : 'text-emerald-600'}`}>{body.length}/2200</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
