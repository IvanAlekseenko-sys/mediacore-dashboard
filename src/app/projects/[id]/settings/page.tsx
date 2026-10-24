'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useToast } from '@/components/Toast'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DemoBanner } from '@/components/ui'
import { t } from '@/lib/i18n'

export default function ProjectSettings() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const brandId = params.id as string
  const [brand, setBrand] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      const b = demoBrands.find((x) => x.id === brandId)
      setBrand(b ? { ...b } : { ...demoBrands[0] })
      setLoading(false)
      return
    }
    fetchJson<{ data?: any }>(`${API_URL}/api/projects/${brandId}`)
      .then((d) => setBrand(d.data))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false))
  }, [brandId])

  const save = async () => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    setSaving(true)
    try {
      await apiRequest(`/api/projects/${brandId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(brand) })
      toast(t('common.actionSuccess'))
    } catch (e) { toast(t('common.actionFailed'), 'error') }
    finally { setSaving(false) }
  }

  const archive = async () => {
    if (!IS_CONFIGURED) {
      setShowArchiveConfirm(false)
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/projects/${brandId}/archive`, { method: 'POST' })
      toast(t('common.actionSuccess'))
      router.push('/projects')
    } catch (e) {
      console.error(e)
    }
  }

  const deleteProject = async () => {
    if (!IS_CONFIGURED) {
      setShowDeleteConfirm(false)
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/projects/${brandId}`, { method: 'DELETE' })
      toast(t('common.actionSuccess'))
      router.push('/projects')
    } catch (e) {
      console.error(e)
    }
  }

  const togglePlatform = (platformId: string) => {
    const platforms = brand.config?.publishing?.platforms || []
    const exists = platforms.find((p: any) => p.id === platformId)
    const updated = exists
      ? platforms.filter((p: any) => p.id !== platformId)
      : [...platforms, { id: platformId, enabled: true, schedule: '0 9 * * *', timezone: 'UTC' }]
    setBrand({ ...brand, config: { ...brand.config, publishing: { ...brand.config?.publishing, platforms: updated } } })
  }

  const updatePlatformSchedule = (platformId: string, field: string, value: string) => {
    const platforms = (brand.config?.publishing?.platforms || []).map((p: any) =>
      p.id === platformId ? { ...p, [field]: value } : p
    )
    setBrand({ ...brand, config: { ...brand.config, publishing: { ...brand.config?.publishing, platforms: platforms } } })
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-[13px]">{t('common.loading')}</div>
  if (!brand) return <div className="text-center py-12 text-slate-500">{t('content.contentNotFound')}</div>

  const platforms = brand.config?.publishing?.platforms || []

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      {!IS_CONFIGURED && <DemoBanner />}
      <div className="flex items-center justify-between">
        <div><Link href={`/projects/${brandId}`} className="text-[12px] text-slate-400 hover:text-slate-600">← {brand.name}</Link><h1 className="text-[20px] font-bold text-slate-900 mt-1">{t('settings.title')}</h1></div>
        <div className="flex gap-2">
          <button onClick={() => setShowArchiveConfirm(true)} className="px-3 py-1.5 text-[12px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100">{t('templates.archive')}</button>
          <button onClick={() => setShowDeleteConfirm(true)} className="px-3 py-1.5 text-[12px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100">{t('common.delete')}</button>
        </div>
      </div>

      {/* Basic Info */}
      <div className="bg-white rounded-xl border p-6 space-y-4">
        <h2 className="text-[14px] font-semibold text-slate-800">{t('settings.general')}</h2>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('prompts.name')} *</label><input value={brand.name || ''} onChange={(e) => setBrand({ ...brand, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">Slug</label><input value={brand.slug || ''} readOnly className="w-full px-3 py-2 border rounded-lg text-[13px] bg-slate-50 text-slate-500 font-mono" /></div>
        </div>
        <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('content.description')}</label><textarea value={brand.description || ''} onChange={(e) => setBrand({ ...brand, description: e.target.value })} rows={2} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 resize-none" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('content.category')}</label><input value={brand.config?.content?.niche || ''} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, niche: e.target.value } } })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">Tone</label><input value={brand.config?.content?.tone || ''} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, tone: e.target.value } } })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
        <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('common.active')}</label><div className="flex gap-2"><button onClick={() => setBrand({ ...brand, active: true })} className={`px-4 py-2 rounded-lg text-[12px] font-medium ${brand.active ? 'bg-emerald-100 text-emerald-700 border border-emerald-300' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>{t('common.active')}</button><button onClick={() => setBrand({ ...brand, active: false })} className={`px-4 py-2 rounded-lg text-[12px] font-medium ${!brand.active ? 'bg-amber-100 text-amber-700 border border-amber-300' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>{t('common.paused')}</button></div></div>
      </div>

      {/* Brand Colors */}
      <div className="bg-white rounded-xl border p-6 space-y-4">
        <h2 className="text-[14px] font-semibold text-slate-800">Brand Colors</h2>
        <div className="grid grid-cols-3 gap-4">
          {(['primary', 'secondary', 'accent'] as const).map((key) => (
            <div key={key}><label className="block text-[12px] font-medium text-slate-600 mb-1.5 capitalize">{key}</label>
              <div className="flex gap-2"><input type="color" value={brand.branding?.[key] || '#6366f1'} onChange={(e) => setBrand({ ...brand, branding: { ...brand.branding, [key]: e.target.value } })} className="w-10 h-10 rounded cursor-pointer border" /><input value={brand.branding?.[key] || ''} onChange={(e) => setBrand({ ...brand, branding: { ...brand.branding, [key]: e.target.value } })} className="flex-1 px-3 py-2 border rounded-lg text-[13px] font-mono" /></div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Configuration */}
      <div className="bg-white rounded-xl border p-6 space-y-4">
        <h2 className="text-[14px] font-semibold text-slate-800">{t('ai.title')}</h2>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('ai.provider')}</label><select value={brand.config?.content?.ai?.provider || 'openai'} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, provider: e.target.value } } } })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none"><option value="openai">OpenAI</option></select></div>
          <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('ai.model')}</label><select value={brand.config?.content?.ai?.model || 'gpt-5.4-mini'} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, model: e.target.value } } } })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none"><option value="gpt-5.4-mini">GPT-5.4-mini (Recommended)</option><option value="gpt-5.4">GPT-5.4 (Advanced)</option><option value="gpt-5.4-nano">GPT-5.4-nano (Fast)</option><option value="gpt-4.1">GPT-4.1 (Legacy)</option></select></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('ai.temperature')} ({brand.config?.content?.ai?.temperature || 0.7})</label><input type="range" min="0" max="2" step="0.1" value={brand.config?.content?.ai?.temperature || 0.7} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, temperature: parseFloat(e.target.value) } } } })} className="w-full" /></div>
          <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('ai.maxTokens')}</label><input type="number" value={brand.config?.content?.ai?.maxTokens || 1024} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, maxTokens: parseInt(e.target.value) } } } })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
        <div><label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('prompts.systemPrompt')}</label><textarea value={brand.config?.content?.ai?.systemPrompt || ''} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, systemPrompt: e.target.value } } } })} rows={6} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 resize-none font-mono" /></div>
      </div>

      {/* Publishing Platforms */}
      <div className="bg-white rounded-xl border p-6 space-y-4">
        <h2 className="text-[14px] font-semibold text-slate-800">{t('publishing.title')}</h2>
        <div className="space-y-3">
          {['instagram', 'telegram', 'tiktok', 'youtube'].map((pid) => {
            const enabled = platforms.some((p: any) => p.id === pid)
            const platform = platforms.find((p: any) => p.id === pid)
            return (
              <div key={pid} className={`p-4 rounded-xl border transition-all ${enabled ? 'border-indigo-200 bg-indigo-50/50' : 'border-slate-200'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium capitalize text-[14px]">{pid}</span>
                  <button onClick={() => togglePlatform(pid)} className={`px-3 py-1 rounded-lg text-[12px] font-medium ${enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{enabled ? t('common.active') : t('common.paused')}</button>
                </div>
                {enabled && (
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <div><label className="block text-[11px] text-slate-500 mb-1">Cron</label><input value={platform?.schedule || '0 9 * * *'} onChange={(e) => updatePlatformSchedule(pid, 'schedule', e.target.value)} className="w-full px-3 py-1.5 border rounded-lg text-[12px] font-mono" /></div>
                    <div><label className="block text-[11px] text-slate-500 mb-1">{t('schedules.timezone')}</label><select value={platform?.timezone || 'UTC'} onChange={(e) => updatePlatformSchedule(pid, 'timezone', e.target.value)} className="w-full px-3 py-1.5 border rounded-lg text-[12px]"><option value="UTC">UTC</option><option value="America/New_York">Eastern</option><option value="Europe/London">London</option><option value="Europe/Moscow">Moscow</option></select></div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Save */}
      <div className="flex justify-end"><button onClick={save} disabled={!IS_CONFIGURED || saving} title={!IS_CONFIGURED ? DEMO_ACTION_MESSAGE : undefined} className="px-6 py-2.5 text-[13px] font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">{!IS_CONFIGURED ? `${t('common.save')} (Demo Mode)` : saving ? t('common.saving') : t('common.save')}</button></div>

      {/* Dialogs */}
      <ConfirmDialog open={showArchiveConfirm} title={t('confirmDialogs.confirmArchive')} message={t('confirmDialogs.archiveProject')} confirmLabel={t('templates.archive')} confirmColor="bg-amber-600" onConfirm={archive} onCancel={() => setShowArchiveConfirm(false)} />
      <ConfirmDialog open={showDeleteConfirm} title={t('confirmDialogs.confirmDelete')} message={t('confirmDialogs.deleteProject') + ' ' + t('confirmDialogs.cannotBeUndone')} confirmLabel={t('common.delete')} onConfirm={deleteProject} onCancel={() => setShowDeleteConfirm(false)} />
    </div>
  )
}
