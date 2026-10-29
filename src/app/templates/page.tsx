'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoTemplates, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useToast } from '@/components/Toast'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DemoBanner, LoadingCard, EmptyState } from '@/components/ui'

interface Template {
  id: string
  template_id: string
  name: string
  description: string
  category: string
  config: any
  is_system: boolean
  is_active: boolean
  created_at: string
}

const inputClass =
  'w-full px-3 py-2 bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-lg text-[13px] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-cyan)] focus:ring-1 focus:ring-[var(--accent-cyan)] transition-colors'
const labelClass = 'block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5'

const defaultFormData = {
  templateId: '',
  name: '',
  description: '',
  category: '',
  config: {
    contentTypes: ['image_post'],
    ai: {
      promptStrategy: 'single-fact',
      systemPrompt: '',
      temperature: 0.7,
      model: 'gpt-5.4-mini',
    },
    imageGeneration: { enabled: true, style: 'illustration', size: '1024x1024' },
    publishing: {
      platforms: [{ id: 'instagram', enabled: true, defaultSchedule: '0 9 * * *' }],
      captionStyle: 'fact-with-emoji',
      hashtagStrategy: '3-5-relevant',
    },
    review: { autoApprove: false, requireImage: true },
    assets: { folder: 'templates', formats: ['png'] },
    analytics: { categories: ['engagement'] },
    defaults: { language: 'en', country: 'US', status: 'active' },
  },
}

export default function TemplateCenter() {
  const { toast } = useToast()
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showPreviewModal, setShowPreviewModal] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [previewData, setPreviewData] = useState<any>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Form state
  const [formData, setFormData] = useState(defaultFormData)

  const loadTemplates = useCallback(async () => {
    if (!IS_CONFIGURED) {
      setTemplates(demoTemplates)
      setLoading(false)
      return
    }
    try {
      const result = await fetchJson<{ data?: Template[] }>(`${API_URL}/api/templates/v2`)
      setTemplates(result.data || [])
    } catch (e) {
      console.error('Failed to load templates:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTemplates()
  }, [loadTemplates])

  // Global Escape key handler for all modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showPreviewModal) setShowPreviewModal(false)
        else if (showEditModal) setShowEditModal(false)
        else if (showCreateModal) setShowCreateModal(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showPreviewModal, showEditModal, showCreateModal])

  const createTemplate = async () => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (!formData.name.trim()) {
      toast('Template name is required', 'error')
      return
    }
    setBusy(true)
    try {
      await apiRequest('/api/templates/v2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      toast('Template created successfully', 'success')
      setShowCreateModal(false)
      await loadTemplates()
    } catch (e) {
      console.error(e)
    } finally {
      setBusy(false)
    }
  }

  const updateTemplate = async () => {
    if (!selectedTemplate) return
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (!formData.name.trim()) {
      toast('Template name is required', 'error')
      return
    }
    setBusy(true)
    try {
      await apiRequest(`/api/templates/v2/${selectedTemplate.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      toast('Template updated successfully', 'success')
      setShowEditModal(false)
      await loadTemplates()
    } catch (e) {
      console.error(e)
    } finally {
      setBusy(false)
    }
  }

  const confirmDeleteTemplate = async () => {
    if (!pendingDeleteId) return
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      setPendingDeleteId(null)
      return
    }
    setBusy(true)
    try {
      await apiRequest(`/api/templates/v2/${pendingDeleteId}`, { method: 'DELETE' })
      toast('Template deleted', 'success')
      setPendingDeleteId(null)
      await loadTemplates()
    } catch (e) {
      console.error(e)
    } finally {
      setBusy(false)
    }
  }

  const archiveTemplate = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/templates/v2/${id}/archive`, { method: 'POST' })
      toast('Template archived', 'success')
      await loadTemplates()
    } catch (e) {
      console.error(e)
    }
  }

  const restoreTemplate = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/templates/v2/${id}/restore`, { method: 'POST' })
      toast('Template restored', 'success')
      await loadTemplates()
    } catch (e) {
      console.error(e)
    }
  }

  const duplicateTemplate = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/templates/v2/${id}/duplicate`, { method: 'POST' })
      toast('Template duplicated', 'success')
      await loadTemplates()
    } catch (e) {
      console.error(e)
    }
  }

  const previewTemplate = async (id: string) => {
    if (!IS_CONFIGURED) {
      const tpl = templates.find((t) => t.id === id) || null
      if (!tpl) return
      setSelectedTemplate(tpl)
      setPreviewData({
        preview: {
          contentTypes: tpl.config?.contentTypes || ['image_post'],
          aiSettings: tpl.config?.ai || { promptStrategy: 'single-fact', temperature: 0.7, model: 'gpt-5.4-mini' },
          publishingPlatforms: (tpl.config?.publishing?.platforms || []).filter((p: any) => p.enabled).map((p: any) => p.id),
        },
      })
      setShowPreviewModal(true)
      return
    }
    try {
      const result = await fetchJson<{ data?: any }>(`${API_URL}/api/templates/v2/${id}/preview`)
      setPreviewData(result.data)
      setSelectedTemplate(templates.find((t) => t.id === id) || null)
      setShowPreviewModal(true)
    } catch (e) {
      console.error(e)
    }
  }

  const openEditModal = (template: Template) => {
    setSelectedTemplate(template)
    setFormData({
      templateId: template.template_id,
      name: template.name,
      description: template.description || '',
      category: template.category,
      config: template.config,
    })
    setShowEditModal(true)
  }

  const filteredTemplates =
    filter === 'all'
      ? templates
      : filter === 'archived'
      ? templates.filter((t) => !t.is_active)
      : templates.filter((t) => t.category === filter && t.is_active)

  const categories = [...new Set(templates.map((t) => t.category).filter(Boolean))]

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            ← Back
          </Link>
          <div className="h-4 w-px bg-[var(--border-default)]" />
          <div>
            <h1 className="text-[20px] font-bold text-[var(--text-primary)]">Template Center</h1>
            <p className="text-[13px] text-[var(--text-muted)] mt-0.5">Reusable brand blueprints and AI workflows</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormData(defaultFormData)
            setShowCreateModal(true)
          }}
          className="px-4 py-2 text-[13px] font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-teal-400 rounded-lg hover:brightness-110 shadow-xs transition-all cursor-pointer"
        >
          Create Template
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 text-[12px] font-medium rounded-lg transition-all cursor-pointer ${
            filter === 'all'
              ? 'bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] font-semibold shadow-xs border border-[var(--accent-cyan)]/30'
              : 'bg-[var(--bg-surface-2)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-default)]'
          }`}
        >
          All ({templates.length})
        </button>
        {categories.map((cat) => {
          const count = templates.filter((t) => t.category === cat).length
          const isActive = filter === cat
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-lg capitalize transition-all cursor-pointer ${
                isActive
                  ? 'bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] font-semibold shadow-xs border border-[var(--accent-cyan)]/30'
                  : 'bg-[var(--bg-surface-2)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-default)]'
              }`}
            >
              {cat} ({count})
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => setFilter('archived')}
          className={`px-3 py-1.5 text-[12px] font-medium rounded-lg transition-all cursor-pointer ${
            filter === 'archived'
              ? 'bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] font-semibold shadow-xs border border-[var(--accent-cyan)]/30'
              : 'bg-[var(--bg-surface-2)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-default)]'
          }`}
        >
          Archived ({templates.filter((t) => !t.is_active).length})
        </button>
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <LoadingCard key={i} />
          ))}
        </div>
      ) : filteredTemplates.length === 0 ? (
        <EmptyState
          icon={
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          }
          title="No templates found"
          description="Try selecting a different filter category or create a new template."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className={`bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-xl p-5 space-y-3.5 hover:border-[var(--accent-cyan)]/40 transition-all ${
                !template.is_active ? 'opacity-65' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-[15px] text-[var(--text-primary)]">{template.name}</h3>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] capitalize mt-0.5">{template.category}</div>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  {template.is_system && (
                    <span className="text-[11px] px-2 py-0.5 bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] border border-[var(--accent-cyan)]/30 rounded-full font-medium">
                      System
                    </span>
                  )}
                  {!template.is_active && (
                    <span className="text-[11px] px-2 py-0.5 bg-[var(--bg-surface-2)] text-[var(--text-muted)] border border-[var(--border-default)] rounded-full font-medium">
                      Archived
                    </span>
                  )}
                </div>
              </div>
              <p className="text-[13px] text-[var(--text-secondary)] line-clamp-2 min-h-[38px]">{template.description}</p>
              <div className="text-[11px] text-[var(--text-muted)] font-mono border-t border-[var(--border-subtle)] pt-2">
                {template.config?.contentTypes?.join(', ') || 'image_post'} · {template.config?.ai?.model || 'gpt-5.4-mini'}
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => previewTemplate(template.id)}
                  className="flex-1 px-3 py-1.5 text-[12px] font-medium bg-[var(--bg-surface-2)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-3)] border border-[var(--border-default)] rounded-lg transition-colors cursor-pointer text-center"
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(template)}
                  className="flex-1 px-3 py-1.5 text-[12px] font-medium bg-[var(--bg-surface-2)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-3)] border border-[var(--border-default)] rounded-lg transition-colors cursor-pointer text-center"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => duplicateTemplate(template.id)}
                  title="Duplicate template"
                  aria-label={`Duplicate ${template.name}`}
                  className="px-2.5 py-1.5 text-[12px] bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-3)] border border-[var(--border-default)] rounded-lg transition-colors cursor-pointer"
                >
                  📋
                </button>
                {!template.is_system && (
                  <button
                    type="button"
                    onClick={() => (template.is_active ? archiveTemplate(template.id) : restoreTemplate(template.id))}
                    title={template.is_active ? 'Archive template' : 'Restore template'}
                    aria-label={template.is_active ? `Archive ${template.name}` : `Restore ${template.name}`}
                    className="px-2.5 py-1.5 text-[12px] bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-3)] border border-[var(--border-default)] rounded-lg transition-colors cursor-pointer"
                  >
                    {template.is_active ? '📦' : '♻️'}
                  </button>
                )}
                {!template.is_system && (
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(template.id)}
                    title="Delete template"
                    aria-label={`Delete ${template.name}`}
                    className="px-2.5 py-1.5 text-[12px] bg-[var(--status-danger-bg)]/20 text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]/40 border border-[var(--status-danger-border)] rounded-lg transition-colors cursor-pointer"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Accessible Create Modal */}
      {showCreateModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-template-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] backdrop-blur-xs px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreateModal(false)
          }}
        >
          <div
            className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-2xl shadow-[var(--shadow-elevated)] w-full max-w-2xl max-h-[85vh] overflow-hidden animate-fade-in flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-default)]">
              <h3 id="create-template-title" className="text-[16px] font-semibold text-[var(--text-primary)]">
                Create Template
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className={labelClass}>Template ID</label>
                <input
                  value={formData.templateId}
                  onChange={(e) => setFormData({ ...formData, templateId: e.target.value })}
                  placeholder="e.g. daily-facts"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label className={labelClass}>Name *</label>
                <input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Daily Facts & Trivia"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  placeholder="Brief summary of this template workflow..."
                  className={`${inputClass} resize-none`}
                />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g. education"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>System Prompt</label>
                <textarea
                  value={formData.config.ai.systemPrompt}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      config: { ...formData.config, ai: { ...formData.config.ai, systemPrompt: e.target.value } },
                    })
                  }
                  rows={4}
                  placeholder="Instructions for the AI generation model..."
                  className={`${inputClass} font-mono resize-none`}
                />
              </div>
            </div>
            <div className="flex justify-end items-center gap-2 px-6 py-4 border-t border-[var(--border-default)] bg-[var(--bg-surface-1)]">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-[13px] font-medium text-[var(--text-secondary)] bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-lg hover:bg-[var(--bg-surface-3)] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={createTemplate}
                disabled={busy}
                className="px-5 py-2 text-[13px] font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-teal-400 rounded-lg hover:brightness-110 shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Accessible Edit Modal */}
      {showEditModal && selectedTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-template-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] backdrop-blur-xs px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowEditModal(false)
          }}
        >
          <div
            className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-2xl shadow-[var(--shadow-elevated)] w-full max-w-2xl max-h-[85vh] overflow-hidden animate-fade-in flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-default)]">
              <div>
                <h3 id="edit-template-title" className="text-[16px] font-semibold text-[var(--text-primary)]">
                  Edit Template
                </h3>
                <p className="text-[12px] text-[var(--text-muted)] mt-0.5">{selectedTemplate.template_id}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className={labelClass}>Name *</label>
                <input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className={`${inputClass} resize-none`}
                />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>System Prompt</label>
                <textarea
                  value={formData.config?.ai?.systemPrompt || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      config: { ...formData.config, ai: { ...formData.config.ai, systemPrompt: e.target.value } },
                    })
                  }
                  rows={4}
                  className={`${inputClass} font-mono resize-none`}
                />
              </div>
            </div>
            <div className="flex justify-end items-center gap-2 px-6 py-4 border-t border-[var(--border-default)] bg-[var(--bg-surface-1)]">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 text-[13px] font-medium text-[var(--text-secondary)] bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-lg hover:bg-[var(--bg-surface-3)] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={updateTemplate}
                disabled={busy}
                className="px-5 py-2 text-[13px] font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-teal-400 rounded-lg hover:brightness-110 shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Accessible Preview Modal */}
      {showPreviewModal && selectedTemplate && previewData && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-template-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] backdrop-blur-xs px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPreviewModal(false)
          }}
        >
          <div
            className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-2xl shadow-[var(--shadow-elevated)] w-full max-w-2xl max-h-[85vh] overflow-hidden animate-fade-in flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-default)]">
              <div>
                <h3 id="preview-template-title" className="text-[16px] font-semibold text-[var(--text-primary)]">
                  Preview: {selectedTemplate.name}
                </h3>
                <p className="text-[12px] text-[var(--text-muted)] mt-0.5">{selectedTemplate.template_id}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <div className="text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">Content Types</div>
                <div className="flex flex-wrap gap-2">
                  {previewData.preview?.contentTypes?.map((type: string) => (
                    <span
                      key={type}
                      className="px-2.5 py-1 bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] border border-[var(--accent-cyan)]/30 rounded-lg text-[12px] font-medium"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">AI Settings</div>
                <div className="p-3.5 bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-xl text-[12px] space-y-1 font-mono text-[var(--text-primary)]">
                  <div>Strategy: {previewData.preview?.aiSettings?.promptStrategy || 'default'}</div>
                  <div>Temperature: {previewData.preview?.aiSettings?.temperature ?? 0.7}</div>
                  <div>Model: {previewData.preview?.aiSettings?.model || 'gpt-5.4-mini'}</div>
                </div>
              </div>
              <div>
                <div className="text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">Publishing Platforms</div>
                <div className="flex flex-wrap gap-2">
                  {previewData.preview?.publishingPlatforms?.length > 0 ? (
                    previewData.preview.publishingPlatforms.map((platform: string) => (
                      <span
                        key={platform}
                        className="px-2.5 py-1 bg-[var(--status-success-bg)] text-[var(--status-success)] border border-[var(--status-success-border)] rounded-lg text-[12px] font-medium capitalize"
                      >
                        {platform}
                      </span>
                    ))
                  ) : (
                    <span className="text-[12px] text-[var(--text-muted)]">None configured</span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">System Prompt</div>
                <div className="p-3.5 bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-xl text-[12px] text-[var(--text-primary)] font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {selectedTemplate.config?.ai?.systemPrompt || 'No system prompt defined.'}
                </div>
              </div>
            </div>
            <div className="flex justify-end items-center px-6 py-4 border-t border-[var(--border-default)] bg-[var(--bg-surface-1)]">
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-2 text-[13px] font-medium text-[var(--text-secondary)] bg-[var(--bg-surface-2)] border border-[var(--border-default)] rounded-lg hover:bg-[var(--bg-surface-3)] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Accessible Confirm Dialog for Template Deletion */}
      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete template?"
        message="This template will be permanently deleted. This action cannot be undone."
        confirmLabel={busy ? 'Deleting...' : 'Delete'}
        onConfirm={confirmDeleteTemplate}
        onCancel={() => {
          if (!busy) setPendingDeleteId(null)
        }}
      />
    </div>
  )
}
