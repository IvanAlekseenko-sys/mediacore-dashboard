'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoBrands } from '@/lib/demo'
import { Card, DemoBanner, Button } from '@/components/ui'

export default function ProjectSettings() {
  const params = useParams()
  const brandId = params.id as string
  const [brand, setBrand] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      setBrand(demoBrands.find((x) => x.id === brandId) || demoBrands[0])
      setLoading(false)
      return
    }
    fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`).then((d) => setBrand(d.data)).finally(() => setLoading(false))
  }, [brandId])

  const save = async () => { setSaving(true); try { if (IS_CONFIGURED) await fetch(`${API_URL}/api/brands/${brandId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(brand) }) } finally { setSaving(false) } }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-[13px]">Loading...</div>

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      {!IS_CONFIGURED && <DemoBanner />}

      <div>
        <Link href={`/projects/${brandId}`} className="text-[12px] text-slate-400 hover:text-slate-600 transition-colors">← {brand?.name || 'Project'}</Link>
        <h1 className="text-[20px] font-bold text-slate-900 mt-1">Project Settings</h1>
      </div>

      <Card className="p-6 space-y-5">
        <h2 className="text-[14px] font-semibold text-slate-800">Brand Configuration</h2>
        <div>
          <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Name</label>
          <input value={brand?.name || ''} onChange={(e) => setBrand({ ...brand, name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Niche</label>
          <input value={brand?.config?.content?.niche || ''} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, niche: e.target.value } } })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Tone</label>
          <input value={brand?.config?.content?.tone || ''} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, tone: e.target.value } } })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-slate-600 mb-1.5">System Prompt</label>
          <textarea value={brand?.config?.content?.ai?.systemPrompt || ''} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, systemPrompt: e.target.value } } } })} rows={5} className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] leading-relaxed outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none transition-shadow" />
        </div>
        <div className="flex justify-end pt-2">
          <Button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
        </div>
      </Card>
    </div>
  )
}
