'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoTemplates, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useI18n } from '@/contexts/I18nContext'
import { useToast } from '@/components/Toast'
import { DemoBanner } from '@/components/ui'

interface Template {
  id: string
  name: string
  description: string
  category: string
  config: any
}

interface WizardStep {
  id: string
  label: string
  icon: string
}

const steps: WizardStep[] = [
  { id: 'template', label: 'Template', icon: '📋' },
  { id: 'identity', label: 'Identity', icon: '✏️' },
  { id: 'platforms', label: 'Platforms', icon: '📱' },
  { id: 'ai', label: 'AI Config', icon: '🤖' },
  { id: 'schedule', label: 'Schedule', icon: '📅' },
  { id: 'review', label: 'Review', icon: '✅' },
]

const OPENAI_MODELS = [
  { id: 'gpt-5.4-mini', name: 'GPT-5.4-mini', label: 'Recommended', default: true },
  { id: 'gpt-5.4', name: 'GPT-5.4', label: 'Advanced' },
  { id: 'gpt-5.4-nano', name: 'GPT-5.4-nano', label: 'Fast & Efficient' },
  { id: 'gpt-4.1', name: 'GPT-4.1', label: 'Legacy' },
]

const TIMEZONES = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'Europe/Berlin', label: 'Berlin (CET/CEST)' },
  { value: 'Europe/Moscow', label: 'Moscow (MSK)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Asia/Shanghai', label: 'Shanghai (CST)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST)' },
]

const FREQUENCIES = [
  { value: 'daily', label: 'Daily', cron: (hour: number) => `0 ${hour} * * *` },
  { value: 'twice-daily', label: 'Twice Daily', cron: (hour: number) => `0 ${hour},${(hour + 12) % 24} * * *` },
  { value: 'weekdays', label: 'Weekdays', cron: (hour: number) => `0 ${hour} * * 1-5` },
  { value: 'weekly', label: 'Weekly', cron: (hour: number) => `0 ${hour} * * 1` },
]

function detectBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

export default function ProjectWizard() {
  const router = useRouter()
  const { t } = useI18n()
  const { toast } = useToast()
  const [step, setStep] = useState(0)
  const [templates, setTemplates] = useState<Template[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [showAdvancedAI, setShowAdvancedAI] = useState(false)

  const browserTimezone = detectBrowserTimezone()

  const [config, setConfig] = useState({
    name: '',
    slug: '',
    description: '',
    niche: '',
    tone: '',
    branding: {
      colors: { primary: '#06b6d4', secondary: '#0ea5e9', accent: '#f59e0b' },
      fonts: { heading: 'Inter', body: 'Inter' },
    },
    platforms: [
      { id: 'instagram', enabled: true, frequency: 'daily', publishTime: '10:00', timezone: browserTimezone },
    ],
    ai: {
      provider: 'openai',
      model: 'gpt-5.4-mini',
      temperature: 0.7,
      maxCompletionTokens: 2048,
      systemPrompt: '',
    },
    autoApprove: false,
    language: 'en',
  })

  useEffect(() => {
    if (!IS_CONFIGURED) {
      setTemplates(demoTemplates)
      setLoading(false)
      return
    }
    fetchJson<{ data?: Template[] }>(`${API_URL}/api/templates`)
      .then((d) => setTemplates(d.data || []))
      .catch((e) => {
        console.error('Failed to load templates:', e)
        setTemplates(demoTemplates)
      })
      .finally(() => setLoading(false))
  }, [])

  const applyTemplate = (template: Template) => {
    setSelectedTemplate(template)
    setConfig((prev) => ({
      ...prev,
      niche: template.config?.ai?.promptStrategy || '',
      tone: template.config?.ai?.systemPrompt?.substring(0, 50) || '',
      ai: {
        ...prev.ai,
        systemPrompt: template.config?.ai?.systemPrompt || '',
        model: template.config?.ai?.model || prev.ai.model,
        temperature: template.config?.ai?.temperature ?? prev.ai.temperature,
      },
      platforms: template.config?.publishing?.platforms?.map((p: any) => ({
        ...p,
        frequency: 'daily',
        publishTime: '10:00',
        timezone: browserTimezone,
      })) || prev.platforms,
    }))
    setStep(1)
  }

  const generateSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  const generateCron = (frequency: string, publishTime: string): string => {
    const hour = parseInt(publishTime.split(':')[0]) || 10
    const freq = FREQUENCIES.find(f => f.value === frequency)
    return freq ? freq.cron(hour) : `0 ${hour} * * *`
  }

  const handleCreate = async () => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (!config.name.trim()) {
      toast('Please enter a project name', 'error')
      return
    }

    setCreating(true)
    try {
      const projectConfig = {
        id: config.slug || generateSlug(config.name),
        name: config.name.trim(),
        description: config.description.trim(),
        template: selectedTemplate?.id || 'custom',
        content: {
          niche: config.niche,
          tone: config.tone,
          style: '',
          contentTypes: ['image_post'],
          autoApprove: config.autoApprove,
          language: config.language || 'en',
          ai: {
            provider: config.ai.provider,
            model: config.ai.model,
            temperature: config.ai.temperature,
            maxTokens: config.ai.maxCompletionTokens,
            systemPrompt: config.ai.systemPrompt,
          },
          imageGeneration: { provider: 'openai', model: 'dall-e-3', style: 'natural', size: '1024x1024' },
        },
        publishing: {
          platforms: config.platforms.map(p => ({
            id: p.id,
            enabled: p.enabled,
            schedule: generateCron(p.frequency, p.publishTime),
            timezone: p.timezone,
          })),
        },
        branding: config.branding,
      }

      const result = await fetchJson<{ data?: any }>(`${API_URL}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectConfig),
      })

      toast('Project created successfully', 'success')
      router.push(`/projects/${result.data?.id || config.slug || generateSlug(config.name)}`)
    } catch (error: any) {
      console.error('Failed to create project:', error)
      toast(error?.message || 'Failed to create project', 'error')
    } finally {
      setCreating(false)
    }
  }

  const getModelLabel = (modelId: string) => {
    const model = OPENAI_MODELS.find(m => m.id === modelId)
    return model ? `${model.name} (${model.label})` : modelId
  }

  const inputClass = 'w-full px-3 py-2 bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-lg text-[13px] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-cyan)] focus:ring-1 focus:ring-[var(--accent-cyan)] transition-colors'

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      {/* Header */}
      <div>
        <h1 className="text-[20px] font-bold text-[var(--text-primary)]">{t('projects.newProject')}</h1>
        <p className="text-[13px] text-[var(--text-muted)] mt-0.5">Set up a new media brand in MediaCore</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-1.5 bg-[var(--bg-surface-1)] rounded-xl border border-[var(--border-default)] p-1.5 overflow-x-auto">
        {steps.map((s, i) => {
          const isActive = i === step
          const isDone = i < step
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => i <= step && setStep(i)}
              disabled={i > step}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[12px] font-medium transition-all whitespace-nowrap',
                isActive
                  ? 'bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] font-semibold shadow-xs border border-[var(--accent-cyan)]/30'
                  : isDone
                  ? 'text-[var(--accent-cyan)]/80 hover:bg-[var(--bg-surface-2)] cursor-pointer'
                  : 'text-[var(--text-muted)] opacity-50 cursor-not-allowed'
              )}
            >
              <span className="text-[13px]">{s.icon}</span>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          )
        })}
      </div>

      {/* Step Content */}
      <div className="mc-card p-6 min-h-[420px] border border-[var(--border-default)]">
        {/* Step 1: Choose Template */}
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">{t('templates.title')}</h2>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5">Select a starting point for your project or begin from scratch</p>
            </div>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-28 rounded-xl bg-[var(--bg-surface-2)] animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {templates.map((template) => {
                  const isSelected = selectedTemplate?.id === template.id
                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => applyTemplate(template)}
                      className={cn(
                        'text-left p-4 rounded-xl border-2 transition-all hover:shadow-md cursor-pointer',
                        isSelected
                          ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/10 shadow-xs'
                          : 'border-[var(--border-default)] bg-[var(--bg-surface-2)] hover:border-[var(--accent-cyan)]/40 hover:bg-[var(--bg-surface-3)]'
                      )}
                    >
                      <div className="font-medium text-[14px] text-[var(--text-primary)]">{template.name}</div>
                      <div className="text-[12px] text-[var(--text-muted)] mt-1 line-clamp-2">{template.description}</div>
                      <div className="text-[11px] text-[var(--text-muted)] opacity-80 mt-2 font-mono">Category: {template.category}</div>
                    </button>
                  )
                })}
                <button
                  type="button"
                  onClick={() => { setSelectedTemplate(null); setStep(1) }}
                  className="text-left p-4 rounded-xl border-2 border-dashed border-[var(--border-default)] bg-[var(--bg-surface-2)] hover:border-[var(--accent-cyan)]/60 hover:bg-[var(--bg-surface-3)] transition-all cursor-pointer"
                >
                  <div className="font-medium text-[14px] text-[var(--text-primary)]">Custom Project</div>
                  <div className="text-[12px] text-[var(--text-muted)] mt-1">Start from scratch with custom parameters</div>
                  <div className="text-[11px] text-[var(--accent-cyan)] mt-2 font-medium">Blank configuration →</div>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Identity */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">Project Identity</h2>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5">Define your project naming, identifier, and brand accent colors</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">Project Name *</label>
                <input
                  value={config.name}
                  onChange={(e) => setConfig({ ...config, name: e.target.value, slug: generateSlug(e.target.value) })}
                  className={inputClass}
                  placeholder="e.g. Space Explorer"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">Slug (Unique identifier)</label>
                <input
                  value={config.slug}
                  onChange={(e) => setConfig({ ...config, slug: e.target.value })}
                  className={`${inputClass} font-mono`}
                  placeholder="space-explorer"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">Description</label>
                <textarea
                  value={config.description}
                  onChange={(e) => setConfig({ ...config, description: e.target.value })}
                  rows={2}
                  className={`${inputClass} resize-none`}
                  placeholder="What is this project about?"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">Primary Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={config.branding.colors.primary}
                      onChange={(e) => setConfig({ ...config, branding: { ...config.branding, colors: { ...config.branding.colors, primary: e.target.value } } })}
                      className="w-10 h-10 rounded-lg border border-[var(--border-default)] cursor-pointer bg-transparent p-0.5"
                    />
                    <input
                      value={config.branding.colors.primary}
                      onChange={(e) => setConfig({ ...config, branding: { ...config.branding, colors: { ...config.branding.colors, primary: e.target.value } } })}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">Accent Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={config.branding.colors.accent}
                      onChange={(e) => setConfig({ ...config, branding: { ...config.branding, colors: { ...config.branding.colors, accent: e.target.value } } })}
                      className="w-10 h-10 rounded-lg border border-[var(--border-default)] cursor-pointer bg-transparent p-0.5"
                    />
                    <input
                      value={config.branding.colors.accent}
                      onChange={(e) => setConfig({ ...config, branding: { ...config.branding, colors: { ...config.branding.colors, accent: e.target.value } } })}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Platforms */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">Platforms</h2>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5">Enable publishing channels for this project</p>
            </div>
            <div className="space-y-3">
              {['instagram', 'telegram', 'tiktok', 'youtube', 'facebook'].map((platform) => {
                const enabled = config.platforms.some((p) => p.id === platform)
                return (
                  <div
                    key={platform}
                    className={cn(
                      'flex items-center justify-between p-4 rounded-xl border transition-all',
                      enabled
                        ? 'border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/5'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface-2)]'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">
                        {platform === 'instagram' ? '📸' : platform === 'telegram' ? '✈️' : platform === 'tiktok' ? '🎵' : platform === 'youtube' ? '🎬' : '📘'}
                      </span>
                      <div>
                        <div className="font-medium text-[14px] text-[var(--text-primary)] capitalize">{platform}</div>
                        <div className="text-[12px] text-[var(--text-muted)]">{enabled ? 'Enabled' : 'Disabled'}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (enabled) {
                          setConfig({ ...config, platforms: config.platforms.filter((p) => p.id !== platform) })
                        } else {
                          setConfig({ ...config, platforms: [...config.platforms, { id: platform, enabled: true, frequency: 'daily', publishTime: '10:00', timezone: browserTimezone }] })
                        }
                      }}
                      className={cn(
                        'px-4 py-2 rounded-lg text-[12px] font-medium transition-colors cursor-pointer',
                        enabled
                          ? 'bg-[var(--accent-rose)]/15 text-[var(--accent-rose)] hover:bg-[var(--accent-rose)]/25'
                          : 'bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/25'
                      )}
                    >
                      {enabled ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Step 4: AI Config */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">AI Configuration</h2>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5">Select LLM provider, default model, and content generation language</p>
            </div>

            {/* Provider & Model */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">{t('ai.provider')}</label>
                <select
                  value={config.ai.provider}
                  onChange={(e) => setConfig({ ...config, ai: { ...config.ai, provider: e.target.value } })}
                  className={inputClass}
                >
                  <option value="openai">OpenAI</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">{t('ai.model')}</label>
                <select
                  value={config.ai.model}
                  onChange={(e) => setConfig({ ...config, ai: { ...config.ai, model: e.target.value } })}
                  className={inputClass}
                >
                  {OPENAI_MODELS.map(m => (
                    <option key={m.id} value={m.id}>{m.name} {m.default ? '(Recommended)' : `— ${m.label}`}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Language Selection */}
            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">Content Language</label>
              <select
                value={config.language || 'en'}
                onChange={(e) => setConfig({ ...config, language: e.target.value })}
                className={inputClass}
              >
                <option value="en">English</option>
                <option value="ru">Русский (Russian)</option>
                <option value="de">Deutsch (German)</option>
                <option value="fr">Français (French)</option>
                <option value="es">Español (Spanish)</option>
                <option value="it">Italiano (Italian)</option>
                <option value="pt">Português (Portuguese)</option>
              </select>
              <p className="text-[11px] text-[var(--text-muted)] mt-1">Content, titles, and captions will be generated in this language.</p>
            </div>

            {/* System Prompt — Inherited */}
            <div className="p-4 bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[12px] font-medium text-[var(--text-primary)]">System Prompt</div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {selectedTemplate ? 'Inherited from selected template' : 'Will be configured in Prompt Center after project creation'}
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] font-medium rounded-full">Auto</span>
              </div>
            </div>

            {/* Advanced AI Settings */}
            <div className="border border-[var(--border-default)] rounded-xl overflow-hidden bg-[var(--bg-surface-2)]">
              <button
                type="button"
                onClick={() => setShowAdvancedAI(!showAdvancedAI)}
                className="w-full flex items-center justify-between p-4 hover:bg-[var(--bg-surface-3)] transition-colors cursor-pointer text-left"
              >
                <span className="text-[13px] font-medium text-[var(--text-primary)]">Advanced AI Settings</span>
                <span className="text-[12px] text-[var(--text-muted)]">{showAdvancedAI ? '▲' : '▼'}</span>
              </button>
              {showAdvancedAI && (
                <div className="px-4 pb-4 space-y-4 border-t border-[var(--border-default)] pt-4">
                  <div>
                    <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                      Temperature ({config.ai.temperature})
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      step="0.1"
                      value={config.ai.temperature}
                      onChange={(e) => setConfig({ ...config, ai: { ...config.ai, temperature: parseFloat(e.target.value) } })}
                      className="w-full accent-[var(--accent-cyan)]"
                    />
                    <div className="flex justify-between text-[10px] text-[var(--text-muted)] mt-1">
                      <span>Precise (0)</span>
                      <span>Balanced (1)</span>
                      <span>Creative (2)</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">Max Completion Tokens</label>
                    <input
                      type="number"
                      value={config.ai.maxCompletionTokens}
                      onChange={(e) => setConfig({ ...config, ai: { ...config.ai, maxCompletionTokens: parseInt(e.target.value) || 2048 } })}
                      className={inputClass}
                    />
                    <div className="text-[10px] text-[var(--text-muted)] mt-1">Maximum tokens the model can generate in a single response</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 5: Schedule */}
        {step === 4 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">Publishing Schedule</h2>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5">Configure when content is published to each platform</p>
            </div>

            <div className="space-y-3">
              {config.platforms.length === 0 ? (
                <div className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-2)] text-[13px] text-[var(--text-muted)]">
                  No platforms enabled. Return to Step 3 to enable at least one platform.
                </div>
              ) : (
                config.platforms.map((platform) => (
                  <div key={platform.id} className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-2)]">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">
                          {platform.id === 'instagram' ? '📸' : platform.id === 'telegram' ? '✈️' : platform.id === 'tiktok' ? '🎵' : platform.id === 'youtube' ? '🎬' : '📘'}
                        </span>
                        <span className="font-medium capitalize text-[14px] text-[var(--text-primary)]">{platform.id}</span>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={platform.enabled}
                          onChange={(e) => {
                            const updated = config.platforms.map((p) => p.id === platform.id ? { ...p, enabled: e.target.checked } : p)
                            setConfig({ ...config, platforms: updated })
                          }}
                          className="w-4 h-4 rounded accent-[var(--accent-cyan)]"
                        />
                        <span className="text-[12px] text-[var(--text-secondary)]">Active in schedule</span>
                      </label>
                    </div>

                    {platform.enabled && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* Frequency */}
                        <div>
                          <label className="block text-[11px] text-[var(--text-muted)] mb-1">Frequency</label>
                          <select
                            value={platform.frequency}
                            onChange={(e) => {
                              const updated = config.platforms.map((p) => p.id === platform.id ? { ...p, frequency: e.target.value } : p)
                              setConfig({ ...config, platforms: updated })
                            }}
                            className={inputClass}
                          >
                            {FREQUENCIES.map(f => (
                              <option key={f.value} value={f.value}>{f.label}</option>
                            ))}
                          </select>
                        </div>

                        {/* Publish Time */}
                        <div>
                          <label className="block text-[11px] text-[var(--text-muted)] mb-1">Publish Time</label>
                          <input
                            type="time"
                            value={platform.publishTime}
                            onChange={(e) => {
                              const updated = config.platforms.map((p) => p.id === platform.id ? { ...p, publishTime: e.target.value } : p)
                              setConfig({ ...config, platforms: updated })
                            }}
                            className={inputClass}
                          />
                        </div>

                        {/* Timezone */}
                        <div>
                          <label className="block text-[11px] text-[var(--text-muted)] mb-1">Timezone</label>
                          <select
                            value={platform.timezone}
                            onChange={(e) => {
                              const updated = config.platforms.map((p) => p.id === platform.id ? { ...p, timezone: e.target.value } : p)
                              setConfig({ ...config, platforms: updated })
                            }}
                            className={inputClass}
                          >
                            {TIMEZONES.map(tz => (
                              <option key={tz.value} value={tz.value}>{tz.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Preview generated cron */}
                    {platform.enabled && (
                      <div className="mt-3 text-[11px] text-[var(--text-muted)]">
                        Schedule expression: <span className="font-mono text-[var(--accent-cyan)]">{generateCron(platform.frequency, platform.publishTime)}</span>
                        {' '}({TIMEZONES.find(tz => tz.value === platform.timezone)?.label || platform.timezone})
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Step 6: Review */}
        {step === 5 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">Review & Create</h2>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5">Verify your brand setup before generating project resources</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-default)]">
                  <div className="text-[11px] text-[var(--text-muted)] mb-1">Project Name</div>
                  <div className="font-medium text-[var(--text-primary)]">{config.name || 'Not set'}</div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-default)]">
                  <div className="text-[11px] text-[var(--text-muted)] mb-1">Slug</div>
                  <div className="font-medium font-mono text-[var(--accent-cyan)]">{config.slug || 'Not set'}</div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-default)]">
                  <div className="text-[11px] text-[var(--text-muted)] mb-1">Template</div>
                  <div className="font-medium text-[var(--text-primary)]">{selectedTemplate?.name || 'Custom'}</div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-default)]">
                  <div className="text-[11px] text-[var(--text-muted)] mb-1">Platforms</div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {config.platforms.filter((p) => p.enabled).length === 0 ? (
                      <span className="text-[12px] text-[var(--text-muted)]">None configured</span>
                    ) : (
                      config.platforms.filter((p) => p.enabled).map((p) => (
                        <span key={p.id} className="text-[11px] px-2.5 py-0.5 bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] rounded-full capitalize font-medium">
                          {p.id}
                        </span>
                      ))
                    )}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-default)]">
                  <div className="text-[11px] text-[var(--text-muted)] mb-1">AI Model</div>
                  <div className="font-medium text-[var(--text-primary)]">{getModelLabel(config.ai.model)}</div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-default)]">
                  <div className="text-[11px] text-[var(--text-muted)] mb-1">Brand Colors</div>
                  <div className="flex gap-2 mt-1">
                    <div className="w-8 h-8 rounded-lg border border-[var(--border-default)] shadow-xs" style={{ backgroundColor: config.branding.colors.primary }} title={`Primary: ${config.branding.colors.primary}`} />
                    <div className="w-8 h-8 rounded-lg border border-[var(--border-default)] shadow-xs" style={{ backgroundColor: config.branding.colors.secondary }} title={`Secondary: ${config.branding.colors.secondary}`} />
                    <div className="w-8 h-8 rounded-lg border border-[var(--border-default)] shadow-xs" style={{ backgroundColor: config.branding.colors.accent }} title={`Accent: ${config.branding.colors.accent}`} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-2">
        <button
          type="button"
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
          className="px-4 py-2 text-[13px] font-medium text-[var(--text-secondary)] bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-lg hover:bg-[var(--bg-surface-3)] disabled:opacity-40 transition-colors cursor-pointer"
        >
          {t('common.back')}
        </button>
        {step < steps.length - 1 ? (
          <button
            type="button"
            onClick={() => setStep(step + 1)}
            disabled={step === 1 && !config.name.trim()}
            className="px-5 py-2 text-[13px] font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-teal-400 rounded-lg hover:brightness-110 disabled:opacity-40 transition-all cursor-pointer shadow-xs"
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCreate}
            disabled={!IS_CONFIGURED || creating || !config.name.trim()}
            title={!IS_CONFIGURED ? DEMO_ACTION_MESSAGE : undefined}
            className="px-6 py-2 text-[13px] font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-teal-400 rounded-lg hover:brightness-110 disabled:opacity-40 transition-all cursor-pointer shadow-xs"
          >
            {!IS_CONFIGURED ? 'Create Project (Requires Backend)' : creating ? 'Creating...' : 'Create Project'}
          </button>
        )}
      </div>
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
