'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useToast } from '@/components/Toast'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Card, DemoBanner, EmptyState, ErrorState, LoadingCard } from '@/components/ui'
import { t } from '@/lib/i18n'

const inputClass =
  'w-full px-3 py-2 bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-lg text-[13px] outline-none focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--ring-focus)] transition-colors'
const labelClass = 'block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5'
const sectionTitleClass = 'text-[14px] font-semibold text-[var(--text-primary)]'
const toggleActive = 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--accent-cyan-border)]'
const toggleInactive = 'bg-[var(--bg-surface-2)] text-[var(--text-secondary)] border border-[var(--border-default)] hover:text-[var(--text-primary)]'

export default function ProjectSettings() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const brandId = params.id as string
  const [brand, setBrand] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    if (!IS_CONFIGURED) {
      const b = demoBrands.find((x) => x.id === brandId)
      setBrand(b ? JSON.parse(JSON.stringify(b)) : null)
      setLoading(false)
      return
    }
    try {
      const d = await fetchJson<{ data?: any }>(`${API_URL}/api/projects/${brandId}`)
      setBrand(d.data || null)
    } catch (e) {
      console.error(e)
      setLoadError(e instanceof Error ? e.message : 'Failed to load project settings')
    } finally {
      setLoading(false)
    }
  }, [brandId])

  useEffect(() => { load() }, [load])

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
    if (busy) return
    setBusy(true)
    try {
      await apiRequest(`/api/projects/${brandId}/archive`, { method: 'POST' })
      toast(t('common.actionSuccess'))
      router.push('/projects')
    } catch (e) {
      // apiRequest already surfaces an error toast; stay on the page
      console.error(e)
      setShowArchiveConfirm(false)
    } finally {
      setBusy(false)
    }
  }

  const deleteProject = async () => {
    if (!IS_CONFIGURED) {
      setShowDeleteConfirm(false)
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (busy) return
    setBusy(true)
    try {
      await apiRequest(`/api/projects/${brandId}`, { method: 'DELETE' })
      toast(t('common.actionSuccess'))
      router.push('/projects')
    } catch (e) {
      console.error(e)
      setShowDeleteConfirm(false)
    } finally {
      setBusy(false)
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

  if (loading) {
    return (
      <div className="space-y-6 max-w-3xl">
        {!IS_CONFIGURED && <DemoBanner />}
        <LoadingCard />
        <LoadingCard />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="space-y-6 max-w-3xl">
        <Link href={`/projects/${brandId}`} className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)]">← Project</Link>
        <ErrorState message={loadError} onRetry={load} />
      </div>
    )
  }

  if (!brand) {
    return (
      <div className="space-y-6 max-w-3xl">
        {!IS_CONFIGURED && <DemoBanner />}
        <Link href="/projects" className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)]">← Projects</Link>
        <EmptyState
          icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" /></svg>}
          title="Project not found"
          description={IS_CONFIGURED ? `No project exists with ID "${brandId}".` : `"${brandId}" is not one of the sample demo projects.`}
          action={<Link href="/projects" className="text-[13px] font-medium text-[var(--accent-cyan)] hover:text-[var(--accent-cyan-bright)]">Back to projects</Link>}
        />
      </div>
    )
  }

  const platforms = brand.config?.publishing?.platforms || []

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      {!IS_CONFIGURED && <DemoBanner message="viewing sample project settings. Changes cannot be saved without a configured backend." />}
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link href={`/projects/${brandId}`} className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">← {brand.name}</Link>
          <h1 className="text-[20px] font-bold tracking-tight text-[var(--text-primary)] mt-1">{t('settings.title')}</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setShowArchiveConfirm(true)} className="px-3 py-1.5 text-[12px] font-medium text-[var(--status-warning)] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] rounded-lg hover:brightness-110 transition-all">{t('templates.archive')}</button>
          <button type="button" onClick={() => setShowDeleteConfirm(true)} className="px-3 py-1.5 text-[12px] font-medium text-[var(--status-danger)] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] rounded-lg hover:brightness-110 transition-all">{t('common.delete')}</button>
        </div>
      </div>

      {/* Basic Info */}
      <Card className="p-6 space-y-4">
        <h2 className={sectionTitleClass}>{t('settings.general')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label htmlFor="project-name" className={labelClass}>{t('prompts.name')} *</label><input id="project-name" value={brand.name || ''} onChange={(e) => setBrand({ ...brand, name: e.target.value })} className={inputClass} /></div>
          <div><label htmlFor="project-slug" className={labelClass}>Slug</label><input id="project-slug" value={brand.slug || ''} readOnly className={`${inputClass} font-mono text-[var(--text-muted)] cursor-not-allowed`} /></div>
        </div>
        <div><label htmlFor="project-description" className={labelClass}>{t('content.description')}</label><textarea id="project-description" value={brand.description || ''} onChange={(e) => setBrand({ ...brand, description: e.target.value })} rows={2} className={`${inputClass} resize-none`} /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label htmlFor="project-niche" className={labelClass}>{t('content.category')}</label><input id="project-niche" value={brand.config?.content?.niche || ''} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, niche: e.target.value } } })} className={inputClass} /></div>
          <div><label htmlFor="project-tone" className={labelClass}>Tone</label><input id="project-tone" value={brand.config?.content?.tone || ''} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, tone: e.target.value } } })} className={inputClass} /></div>
        </div>
        <div>
          <span className={labelClass}>{t('common.active')}</span>
          <div className="flex gap-2" role="group" aria-label="Project status">
            <button type="button" aria-pressed={!!brand.active} onClick={() => setBrand({ ...brand, active: true })} className={`px-4 py-2 rounded-lg text-[12px] font-medium transition-colors ${brand.active ? 'bg-[var(--status-success-bg)] text-[var(--status-success)] border border-[var(--status-success-border)]' : toggleInactive}`}>{t('common.active')}</button>
            <button type="button" aria-pressed={!brand.active} onClick={() => setBrand({ ...brand, active: false })} className={`px-4 py-2 rounded-lg text-[12px] font-medium transition-colors ${!brand.active ? 'bg-[var(--status-warning-bg)] text-[var(--status-warning)] border border-[var(--status-warning-border)]' : toggleInactive}`}>{t('common.paused')}</button>
          </div>
        </div>
      </Card>

      {/* Brand Colors */}
      <Card className="p-6 space-y-4">
        <h2 className={sectionTitleClass}>Brand Colors</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(['primary', 'secondary', 'accent'] as const).map((key) => (
            <div key={key}><label htmlFor={`color-${key}`} className={`${labelClass} capitalize`}>{key}</label>
              <div className="flex gap-2"><input type="color" aria-label={`${key} color picker`} value={brand.branding?.[key] || '#06b6d4'} onChange={(e) => setBrand({ ...brand, branding: { ...brand.branding, [key]: e.target.value } })} className="w-10 h-10 rounded cursor-pointer border border-[var(--border-default)] bg-transparent" /><input id={`color-${key}`} value={brand.branding?.[key] || ''} onChange={(e) => setBrand({ ...brand, branding: { ...brand.branding, [key]: e.target.value } })} className={`${inputClass} flex-1 font-mono`} /></div>
            </div>
          ))}
        </div>
      </Card>

      {/* AI Configuration */}
      <Card className="p-6 space-y-4">
        <h2 className={sectionTitleClass}>{t('ai.title')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label htmlFor="ai-provider" className={labelClass}>{t('ai.provider')}</label><select id="ai-provider" value={brand.config?.content?.ai?.provider || 'openai'} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, provider: e.target.value } } } })} className={inputClass}><option value="openai">OpenAI</option></select></div>
          <div><label htmlFor="ai-model" className={labelClass}>{t('ai.model')}</label><select id="ai-model" value={brand.config?.content?.ai?.model || 'gpt-5.4-mini'} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, model: e.target.value } } } })} className={inputClass}><option value="gpt-5.4-mini">GPT-5.4-mini (Recommended)</option><option value="gpt-5.4">GPT-5.4 (Advanced)</option><option value="gpt-5.4-nano">GPT-5.4-nano (Fast)</option><option value="gpt-4.1">GPT-4.1 (Legacy)</option></select></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label htmlFor="ai-temperature" className={labelClass}>{t('ai.temperature')} ({brand.config?.content?.ai?.temperature || 0.7})</label><input id="ai-temperature" type="range" min="0" max="2" step="0.1" value={brand.config?.content?.ai?.temperature || 0.7} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, temperature: parseFloat(e.target.value) } } } })} className="w-full accent-[var(--accent-cyan)]" /></div>
          <div><label htmlFor="ai-max-tokens" className={labelClass}>{t('ai.maxTokens')}</label><input id="ai-max-tokens" type="number" value={brand.config?.content?.ai?.maxTokens || 1024} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, maxTokens: parseInt(e.target.value) } } } })} className={inputClass} /></div>
        </div>
        <div><label htmlFor="ai-system-prompt" className={labelClass}>{t('prompts.systemPrompt')}</label><textarea id="ai-system-prompt" value={brand.config?.content?.ai?.systemPrompt || ''} onChange={(e) => setBrand({ ...brand, config: { ...brand.config, content: { ...brand.config?.content, ai: { ...brand.config?.content?.ai, systemPrompt: e.target.value } } } })} rows={6} className={`${inputClass} resize-none font-mono`} /></div>
      </Card>

      {/* Publishing Platforms */}
      <Card className="p-6 space-y-4">
        <h2 className={sectionTitleClass}>{t('publishing.title')}</h2>
        <div className="space-y-3">
          {['instagram', 'telegram', 'tiktok', 'youtube'].map((pid) => {
            const enabled = platforms.some((p: any) => p.id === pid)
            const platform = platforms.find((p: any) => p.id === pid)
            return (
              <div key={pid} className={`p-4 rounded-xl border transition-all ${enabled ? 'border-[var(--accent-cyan-border)] bg-[var(--accent-cyan-soft)]' : 'border-[var(--border-subtle)] bg-[var(--bg-surface-2)]'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium capitalize text-[14px] text-[var(--text-primary)]">{pid}</span>
                  <button type="button" aria-pressed={enabled} onClick={() => togglePlatform(pid)} className={`px-3 py-1 rounded-lg text-[12px] font-medium transition-colors ${enabled ? toggleActive : toggleInactive}`}>{enabled ? t('common.active') : t('common.paused')}</button>
                </div>
                {enabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                    <div><label htmlFor={`cron-${pid}`} className="block text-[11px] text-[var(--text-muted)] mb-1">Cron</label><input id={`cron-${pid}`} value={platform?.schedule || '0 9 * * *'} onChange={(e) => updatePlatformSchedule(pid, 'schedule', e.target.value)} className={`${inputClass} font-mono text-[12px]`} /></div>
                    <div><label htmlFor={`tz-${pid}`} className="block text-[11px] text-[var(--text-muted)] mb-1">{t('schedules.timezone')}</label><select id={`tz-${pid}`} value={platform?.timezone || 'UTC'} onChange={(e) => updatePlatformSchedule(pid, 'timezone', e.target.value)} className={`${inputClass} text-[12px]`}><option value="UTC">UTC</option><option value="America/New_York">Eastern</option><option value="Europe/London">London</option><option value="Europe/Moscow">Moscow</option></select></div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="p-6 space-y-4 border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]/20">
        <div>
          <h2 className="text-[14px] font-semibold text-[var(--status-danger)]">Danger Zone</h2>
          <p className="text-[12px] text-[var(--text-muted)] mt-0.5">Archive or delete this project</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div>
            <div className="text-[13px] font-medium text-[var(--text-primary)]">Archive project</div>
            <div className="text-[11px] text-[var(--text-muted)]">Deactivate this project and remove it from active lists</div>
          </div>
          <button
            type="button"
            onClick={() => setShowArchiveConfirm(true)}
            className="px-4 py-2 text-[12px] font-medium text-amber-500 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors cursor-pointer"
          >
            Archive Project
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <div>
            <div className="text-[13px] font-medium text-[var(--text-primary)]">Delete project</div>
            <div className="text-[11px] text-[var(--text-muted)]">Permanently delete this project and all related data</div>
          </div>
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="px-4 py-2 text-[12px] font-medium text-[var(--status-danger)] bg-[var(--status-danger-bg)] hover:bg-[var(--status-danger-bg)]/80 border border-[var(--status-danger-border)] rounded-lg transition-colors cursor-pointer"
          >
            Delete Project
          </button>
        </div>
      </Card>

      {/* Save */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={save}
          disabled={!IS_CONFIGURED || saving}
          title={!IS_CONFIGURED ? DEMO_ACTION_MESSAGE : undefined}
          className="px-6 py-2.5 text-[13px] font-medium text-white bg-gradient-to-r from-blue-600 to-cyan-600 border border-cyan-400/30 hover:from-blue-500 hover:to-cyan-500 shadow-[var(--glow-blue)] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {!IS_CONFIGURED ? `${t('common.save')} (Demo Mode)` : saving ? t('common.saving') : t('common.save')}
        </button>
      </div>

      {/* Dialogs */}
      <ConfirmDialog open={showArchiveConfirm} title={t('confirmDialogs.confirmArchive')} message={t('confirmDialogs.archiveProject')} confirmLabel={busy ? '...' : t('templates.archive')} confirmColor="bg-amber-600 hover:bg-amber-500" onConfirm={archive} onCancel={() => { if (!busy) setShowArchiveConfirm(false) }} />
      <ConfirmDialog open={showDeleteConfirm} title={t('confirmDialogs.confirmDelete')} message={t('confirmDialogs.deleteProject') + ' ' + t('confirmDialogs.cannotBeUndone')} confirmLabel={busy ? '...' : t('common.delete')} onConfirm={deleteProject} onCancel={() => { if (!busy) setShowDeleteConfirm(false) }} />
    </div>
  )
}
