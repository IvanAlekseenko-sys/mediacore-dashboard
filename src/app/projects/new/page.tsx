'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { API_URL } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { useI18n } from '@/contexts/I18nContext'

interface Template { id: string; name: string; description: string; category: string; config: any }
interface WizardStep { id: string; label: string; icon: string }

const steps: WizardStep[] = [
  { id: 'template', label: 'Template', icon: '📋' },
  { id: 'identity', label: 'Identity', icon: '✏️' },
  { id: 'platforms', label: 'Platforms', icon: '📱' },
  { id: 'ai', label: 'AI Config', icon: '🤖' },
  { id: 'schedule', label: 'Schedule', icon: '📅' },
  { id: 'review', label: 'Review', icon: '✅' },
]

export default function ProjectWizard() {
  const router = useRouter()
  const { t } = useI18n()
  const [step, setStep] = useState(0)
  const [templates, setTemplates] = useState<Template[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  const [config, setConfig] = useState({
    name: '',
    slug: '',
    description: '',
    niche: '',
    tone: '',
    branding: {
      colors: { primary: '#6366f1', secondary: '#818cf8', accent: '#f59e0b' },
      fonts: { heading: 'Inter', body: 'Inter' },
    },
    platforms: [
      { id: 'instagram', enabled: true, schedule: '0 9 * * *', timezone: 'UTC' },
    ],
    ai: {
      provider: 'openai',
      model: 'gpt-4o',
      temperature: 0.7,
      maxTokens: 1024,
      systemPrompt: '',
    },
    autoApprove: false,
  })

  useEffect(() => {
    fetchJson<{ data?: Template[] }>(`${API_URL}/api/templates`).then((d) => setTemplates(d.data || [])).finally(() => setLoading(false))
  }, [])

  const applyTemplate = (template: Template) => {
    setSelectedTemplate(template)
    setConfig((prev) => ({
      ...prev,
      niche: template.config?.ai?.promptStrategy || '',
      tone: template.config?.ai?.systemPrompt?.substring(0, 50) || '',
      ai: { ...prev.ai, systemPrompt: template.config?.ai?.systemPrompt || '' },
      platforms: template.config?.publishing?.platforms || prev.platforms,
    }))
    setStep(1)
  }

  const generateSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  const handleCreate = async () => {
    setCreating(true)
    try {
      const projectConfig = {
        id: config.slug || generateSlug(config.name),
        name: config.name,
        description: config.description,
        template: selectedTemplate?.id || 'custom',
        content: {
          niche: config.niche,
          tone: config.tone,
          style: '',
          contentTypes: ['image_post'],
          autoApprove: config.autoApprove,
          ai: config.ai,
          imageGeneration: { provider: 'openai', model: 'dall-e-3', style: 'natural', size: '1024x1024' },
        },
        publishing: { platforms: config.platforms },
        branding: config.branding,
      }

      const result = await fetchJson<{ data?: any }>(`${API_URL}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectConfig),
      })

      router.push(`/projects/${result.data?.id}`)
    } catch (error) {
      console.error('Failed to create project:', error)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-[20px] font-bold text-slate-900">Create New Project</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">Set up a new media brand in MediaCore</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-1 bg-white rounded-xl border p-2">
        {steps.map((s, i) => (
          <button
            key={s.id}
            onClick={() => i <= step && setStep(i)}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[12px] font-medium transition-all',
              i === step ? 'bg-indigo-50 text-indigo-700' : i < step ? 'text-emerald-600' : 'text-slate-400'
            )}
          >
            <span>{s.icon}</span>
            <span className="hidden sm:inline">{s.label}</span>
          </button>
        ))}
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-xl border p-6 min-h-[400px]">
        {/* Step 1: Choose Template */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-[16px] font-semibold text-slate-800">Choose a Template</h2>
            <p className="text-[13px] text-slate-500">Select a starting point for your project</p>
            <div className="grid grid-cols-2 gap-3">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => applyTemplate(template)}
                  className={cn(
                    'text-left p-4 rounded-xl border-2 transition-all hover:shadow-md',
                    selectedTemplate?.id === template.id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-200 hover:border-slate-300'
                  )}
                >
                  <div className="font-medium text-[14px] text-slate-900">{template.name}</div>
                  <div className="text-[12px] text-slate-500 mt-1">{template.description}</div>
                  <div className="text-[11px] text-slate-400 mt-2">Category: {template.category}</div>
                </button>
              ))}
              <button
                onClick={() => { setSelectedTemplate(null); setStep(1) }}
                className="text-left p-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-indigo-400 transition-all"
              >
                <div className="font-medium text-[14px] text-slate-700">Custom Project</div>
                <div className="text-[12px] text-slate-500 mt-1">Start from scratch</div>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Identity */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-[16px] font-semibold text-slate-800">Project Identity</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Project Name *</label>
                <input value={config.name} onChange={(e) => setConfig({ ...config, name: e.target.value, slug: generateSlug(e.target.value) })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Space Explorer" />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Slug</label>
                <input value={config.slug} onChange={(e) => setConfig({ ...config, slug: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 font-mono" />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Description</label>
                <textarea value={config.description} onChange={(e) => setConfig({ ...config, description: e.target.value })} rows={2} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 resize-none" placeholder="What is this project about?" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Primary Color</label>
                  <div className="flex gap-2"><input type="color" value={config.branding.colors.primary} onChange={(e) => setConfig({ ...config, branding: { ...config.branding, colors: { ...config.branding.colors, primary: e.target.value } } })} className="w-10 h-10 rounded cursor-pointer" /><input value={config.branding.colors.primary} onChange={(e) => setConfig({ ...config, branding: { ...config.branding, colors: { ...config.branding.colors, primary: e.target.value } } })} className="flex-1 px-3 py-2 border rounded-lg text-[13px] font-mono" /></div>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Accent Color</label>
                  <div className="flex gap-2"><input type="color" value={config.branding.colors.accent} onChange={(e) => setConfig({ ...config, branding: { ...config.branding, colors: { ...config.branding.colors, accent: e.target.value } } })} className="w-10 h-10 rounded cursor-pointer" /><input value={config.branding.colors.accent} onChange={(e) => setConfig({ ...config, branding: { ...config.branding, colors: { ...config.branding.colors, accent: e.target.value } } })} className="flex-1 px-3 py-2 border rounded-lg text-[13px] font-mono" /></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Platforms */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-[16px] font-semibold text-slate-800">Platforms</h2>
            <p className="text-[13px] text-slate-500">Enable publishing platforms for this project</p>
            <div className="space-y-3">
              {['instagram', 'telegram', 'tiktok', 'youtube', 'facebook'].map((platform) => {
                const enabled = config.platforms.some((p) => p.id === platform)
                return (
                  <div key={platform} className={cn('flex items-center justify-between p-4 rounded-xl border transition-all', enabled ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200')}>
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{platform === 'instagram' ? '📸' : platform === 'telegram' ? '✈️' : platform === 'tiktok' ? '🎵' : platform === 'youtube' ? '🎬' : '📘'}</span>
                      <div><div className="font-medium text-[14px] capitalize">{platform}</div><div className="text-[12px] text-slate-500">{enabled ? 'Enabled' : 'Disabled'}</div></div>
                    </div>
                    <button onClick={() => {
                      if (enabled) { setConfig({ ...config, platforms: config.platforms.filter((p) => p.id !== platform) }) }
                      else { setConfig({ ...config, platforms: [...config.platforms, { id: platform, enabled: true, schedule: '0 9 * * *', timezone: 'UTC' }] }) }
                    }} className={cn('px-4 py-2 rounded-lg text-[12px] font-medium transition-colors', enabled ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200')}>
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
            <h2 className="text-[16px] font-semibold text-slate-800">AI Configuration</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Provider</label>
                  <select value={config.ai.provider} onChange={(e) => setConfig({ ...config, ai: { ...config.ai, provider: e.target.value } })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="google">Google AI</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Model</label>
                  <select value={config.ai.model} onChange={(e) => setConfig({ ...config, ai: { ...config.ai, model: e.target.value } })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="gpt-4o">GPT-4o</option>
                    <option value="gpt-4o-mini">GPT-4o Mini</option>
                    <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Temperature ({config.ai.temperature})</label>
                  <input type="range" min="0" max="2" step="0.1" value={config.ai.temperature} onChange={(e) => setConfig({ ...config, ai: { ...config.ai, temperature: parseFloat(e.target.value) } })} className="w-full" />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Max Tokens</label>
                  <input type="number" value={config.ai.maxTokens} onChange={(e) => setConfig({ ...config, ai: { ...config.ai, maxTokens: parseInt(e.target.value) } })} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-slate-600 mb-1.5">System Prompt</label>
                <textarea value={config.ai.systemPrompt} onChange={(e) => setConfig({ ...config, ai: { ...config.ai, systemPrompt: e.target.value } })} rows={6} className="w-full px-3 py-2 border rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 resize-none font-mono" placeholder="You are a content writer for..." />
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Schedule */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-[16px] font-semibold text-slate-800">Publishing Schedule</h2>
            <div className="space-y-3">
              {config.platforms.map((platform) => (
                <div key={platform.id} className="p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium capitalize">{platform.id}</span>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={platform.enabled} onChange={(e) => {
                        const updated = config.platforms.map((p) => p.id === platform.id ? { ...p, enabled: e.target.checked } : p)
                        setConfig({ ...config, platforms: updated })
                      }} className="w-4 h-4 rounded" />
                      <span className="text-[12px] text-slate-600">Enabled</span>
                    </label>
                  </div>
                  {platform.enabled && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">Cron Schedule</label>
                        <input value={platform.schedule} onChange={(e) => {
                          const updated = config.platforms.map((p) => p.id === platform.id ? { ...p, schedule: e.target.value } : p)
                          setConfig({ ...config, platforms: updated })
                        }} className="w-full px-3 py-2 border rounded-lg text-[13px] font-mono" />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">Timezone</label>
                        <select value={platform.timezone} onChange={(e) => {
                          const updated = config.platforms.map((p) => p.id === platform.id ? { ...p, timezone: e.target.value } : p)
                          setConfig({ ...config, platforms: updated })
                        }} className="w-full px-3 py-2 border rounded-lg text-[13px]">
                          <option value="UTC">UTC</option>
                          <option value="America/New_York">Eastern (ET)</option>
                          <option value="America/Chicago">Central (CT)</option>
                          <option value="America/Los_Angeles">Pacific (PT)</option>
                          <option value="Europe/London">London</option>
                          <option value="Europe/Moscow">Moscow</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 6: Review */}
        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-[16px] font-semibold text-slate-800">Review & Create</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-slate-50"><div className="text-[11px] text-slate-500 mb-1">Project Name</div><div className="font-medium">{config.name || 'Not set'}</div></div>
                <div className="p-4 rounded-xl bg-slate-50"><div className="text-[11px] text-slate-500 mb-1">Slug</div><div className="font-medium font-mono">{config.slug || 'Not set'}</div></div>
                <div className="p-4 rounded-xl bg-slate-50"><div className="text-[11px] text-slate-500 mb-1">Template</div><div className="font-medium">{selectedTemplate?.name || 'Custom'}</div></div>
              </div>
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-slate-50"><div className="text-[11px] text-slate-500 mb-1">Platforms</div><div className="flex gap-1">{config.platforms.filter((p) => p.enabled).map((p) => <span key={p.id} className="text-[11px] px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full capitalize">{p.id}</span>)}</div></div>
                <div className="p-4 rounded-xl bg-slate-50"><div className="text-[11px] text-slate-500 mb-1">AI Model</div><div className="font-medium">{config.ai.provider} / {config.ai.model}</div></div>
                <div className="p-4 rounded-xl bg-slate-50"><div className="text-[11px] text-slate-500 mb-1">Brand Colors</div><div className="flex gap-2 mt-1"><div className="w-8 h-8 rounded-lg" style={{ backgroundColor: config.branding.colors.primary }} /><div className="w-8 h-8 rounded-lg" style={{ backgroundColor: config.branding.colors.secondary }} /><div className="w-8 h-8 rounded-lg" style={{ backgroundColor: config.branding.colors.accent }} /></div></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="px-4 py-2 text-[13px] font-medium text-slate-600 bg-white border rounded-lg hover:bg-slate-50 disabled:opacity-40">Back</button>
        {step < steps.length - 1 ? (
          <button onClick={() => setStep(step + 1)} disabled={step === 1 && !config.name} className="px-4 py-2 text-[13px] font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-40">Next</button>
        ) : (
          <button onClick={handleCreate} disabled={creating || !config.name} className="px-6 py-2 text-[13px] font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-40">
            {creating ? 'Creating...' : 'Create Project'}
          </button>
        )}
      </div>
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
