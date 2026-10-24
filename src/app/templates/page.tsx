'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoTemplates, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useToast } from '@/components/Toast'
import { DemoBanner } from '@/components/ui'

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

  // Form state
  const [formData, setFormData] = useState({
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
        model: 'gpt-5.4-mini'
      },
      imageGeneration: { enabled: true, style: 'illustration', size: '1024x1024' },
      publishing: {
        platforms: [{ id: 'instagram', enabled: true, defaultSchedule: '0 9 * * *' }],
        captionStyle: 'fact-with-emoji',
        hashtagStrategy: '3-5-relevant'
      },
      review: { autoApprove: false, requireImage: true },
      assets: { folder: 'templates', formats: ['png'] },
      analytics: { categories: ['engagement'] },
      defaults: { language: 'en', country: 'US', status: 'active' }
    }
  })

  useEffect(() => {
    loadTemplates()
  }, [])

  const loadTemplates = async () => {
    if (!IS_CONFIGURED) {
      setTemplates(demoTemplates)
      setLoading(false)
      return
    }
    try {
      const result = await fetchJson<{ data?: Template[] }>(`${API_URL}/api/templates/v2`)
      setTemplates(result.data || [])
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  const createTemplate = async () => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/templates/v2`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      setShowCreateModal(false)
      loadTemplates()
    } catch (e) { console.error(e) }
  }

  const updateTemplate = async () => {
    if (!selectedTemplate) return
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/templates/v2/${selectedTemplate.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      setShowEditModal(false)
      loadTemplates()
    } catch (e) { console.error(e) }
  }

  const deleteTemplate = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (!confirm('Are you sure you want to delete this template?')) return
    try {
      await apiRequest(`/api/templates/v2/${id}`, { method: 'DELETE' })
      loadTemplates()
    } catch (e) { console.error(e) }
  }

  const archiveTemplate = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/templates/v2/${id}/archive`, { method: 'POST' })
      loadTemplates()
    } catch (e) { console.error(e) }
  }

  const restoreTemplate = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/templates/v2/${id}/restore`, { method: 'POST' })
      loadTemplates()
    } catch (e) { console.error(e) }
  }

  const duplicateTemplate = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/templates/v2/${id}/duplicate`, { method: 'POST' })
      loadTemplates()
    } catch (e) { console.error(e) }
  }

  const previewTemplate = async (id: string) => {
    if (!IS_CONFIGURED) {
      const tpl = templates.find(t => t.id === id) || null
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
      setSelectedTemplate(templates.find(t => t.id === id) || null)
      setShowPreviewModal(true)
    } catch (e) { console.error(e) }
  }

  const openEditModal = (template: Template) => {
    setSelectedTemplate(template)
    setFormData({
      templateId: template.template_id,
      name: template.name,
      description: template.description || '',
      category: template.category,
      config: template.config
    })
    setShowEditModal(true)
  }

  const filteredTemplates = filter === 'all'
    ? templates
    : filter === 'archived'
      ? templates.filter(t => !t.is_active)
      : templates.filter(t => t.category === filter && t.is_active)

  const categories = [...new Set(templates.map(t => t.category))]

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>

  return (
    <div className="space-y-4">
      {!IS_CONFIGURED && <DemoBanner />}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-gray-500 hover:text-gray-700">← Back</Link>
          <h1 className="text-xl font-semibold">Template Center</h1>
        </div>
        <button
          onClick={() => {
            setFormData({
              templateId: '',
              name: '',
              description: '',
              category: '',
              config: {
                contentTypes: ['image_post'],
                ai: { promptStrategy: 'single-fact', systemPrompt: '', temperature: 0.7, model: 'gpt-5.4-mini' },
                imageGeneration: { enabled: true, style: 'illustration', size: '1024x1024' },
                publishing: { platforms: [{ id: 'instagram', enabled: true, defaultSchedule: '0 9 * * *' }], captionStyle: 'fact-with-emoji', hashtagStrategy: '3-5-relevant' },
                review: { autoApprove: false, requireImage: true },
                assets: { folder: 'templates', formats: ['png'] },
                analytics: { categories: ['engagement'] },
                defaults: { language: 'en', country: 'US', status: 'active' }
              }
            })
            setShowCreateModal(true)
          }}
          className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg"
        >
          Create Template
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 text-sm rounded-lg ${filter === 'all' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'}`}
        >
          All ({templates.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 text-sm rounded-lg ${filter === cat ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'}`}
          >
            {cat} ({templates.filter(t => t.category === cat).length})
          </button>
        ))}
        <button
          onClick={() => setFilter('archived')}
          className={`px-3 py-1.5 text-sm rounded-lg ${filter === 'archived' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'}`}
        >
          Archived ({templates.filter(t => !t.is_active).length})
        </button>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTemplates.map((template) => (
          <div key={template.id} className={`bg-white rounded-xl border p-4 space-y-3 ${!template.is_active ? 'opacity-60' : ''}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="font-medium">{template.name}</div>
                <div className="text-xs text-gray-500">{template.category}</div>
              </div>
              <div className="flex gap-1">
                {template.is_system && (
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">System</span>
                )}
                {!template.is_active && (
                  <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">Archived</span>
                )}
              </div>
            </div>
            <div className="text-sm text-gray-600 line-clamp-2">{template.description}</div>
            <div className="text-xs text-gray-400">
              {template.config.contentTypes.join(', ')} · {template.config.ai.model}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => previewTemplate(template.id)}
                className="flex-1 px-3 py-1.5 text-sm bg-gray-100 rounded-lg"
              >
                Preview
              </button>
              <button
                onClick={() => openEditModal(template)}
                className="flex-1 px-3 py-1.5 text-sm bg-gray-100 rounded-lg"
              >
                Edit
              </button>
              <button
                onClick={() => duplicateTemplate(template.id)}
                className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg"
              >
                📋
              </button>
              {!template.is_system && (
                <button
                  onClick={() => template.is_active ? archiveTemplate(template.id) : restoreTemplate(template.id)}
                  className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg"
                >
                  {template.is_active ? '📦' : '♻️'}
                </button>
              )}
              {!template.is_system && (
                <button
                  onClick={() => deleteTemplate(template.id)}
                  className="px-3 py-1.5 text-sm bg-red-100 text-red-600 rounded-lg"
                >
                  🗑️
                </button>
              )}
            </div>
          </div>
        ))}
        {filteredTemplates.length === 0 && (
          <div className="col-span-full text-center text-gray-500 py-12">
            No templates found.
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">Create Template</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Template ID</label>
                <input
                  value={formData.templateId}
                  onChange={(e) => setFormData({ ...formData, templateId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">System Prompt</label>
                <textarea
                  value={formData.config.ai.systemPrompt}
                  onChange={(e) => setFormData({
                    ...formData,
                    config: { ...formData.config, ai: { ...formData.config.ai, systemPrompt: e.target.value } }
                  })}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">
                Cancel
              </button>
              <button onClick={createTemplate} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg">
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">Edit Template</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">System Prompt</label>
                <textarea
                  value={formData.config.ai.systemPrompt}
                  onChange={(e) => setFormData({
                    ...formData,
                    config: { ...formData.config, ai: { ...formData.config.ai, systemPrompt: e.target.value } }
                  })}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowEditModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">
                Cancel
              </button>
              <button onClick={updateTemplate} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg">
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && selectedTemplate && previewData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">Preview: {selectedTemplate.name}</h3>
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-gray-700 mb-1">Content Types</div>
                <div className="flex gap-2">
                  {previewData.preview.contentTypes.map((type: string) => (
                    <span key={type} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">{type}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-700 mb-1">AI Settings</div>
                <div className="p-3 bg-gray-50 rounded-lg text-sm">
                  <div>Strategy: {previewData.preview.aiSettings.promptStrategy}</div>
                  <div>Temperature: {previewData.preview.aiSettings.temperature}</div>
                  <div>Model: {previewData.preview.aiSettings.model}</div>
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-700 mb-1">Publishing Platforms</div>
                <div className="flex gap-2">
                  {previewData.preview.publishingPlatforms.map((platform: string) => (
                    <span key={platform} className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">{platform}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-700 mb-1">System Prompt</div>
                <div className="p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap">
                  {selectedTemplate.config.ai.systemPrompt}
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <button onClick={() => setShowPreviewModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
