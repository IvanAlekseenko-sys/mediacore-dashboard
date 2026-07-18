'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { t } from '@/lib/i18n'

interface PromptVariable {
  name: string
  type: 'text' | 'number' | 'select' | 'boolean'
  description?: string
  defaultValue?: string
  options?: string[]
}

interface Prompt {
  id: string
  name: string
  system_prompt: string
  user_prompt: string
  variables: PromptVariable[]
  version: number
  is_active: boolean
  created_at: string
}

export default function PromptCenter() {
  const params = useParams()
  const brandId = params.id as string
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showPreviewModal, setShowPreviewModal] = useState(false)
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null)
  const [previewVariables, setPreviewVariables] = useState<Record<string, string>>({})
  const [previewResult, setPreviewResult] = useState<{ systemPrompt: string; userPrompt: string } | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    systemPrompt: '',
    userPrompt: '',
    variables: [] as PromptVariable[]
  })

  useEffect(() => { loadPrompts() }, [brandId])

  const loadPrompts = async () => {
    try {
      const result = await fetchJson<{ data?: Prompt[] }>(`${API_URL}/api/prompts/brand/${brandId}`)
      setPrompts(result.data || [])
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  const createPrompt = async () => {
    try {
      await fetch(`${API_URL}/api/prompts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand_id: brandId, ...formData })
      })
      setShowCreateModal(false)
      loadPrompts()
    } catch (e) { console.error(e) }
  }

  const updatePrompt = async () => {
    if (!selectedPrompt) return
    try {
      await fetch(`${API_URL}/api/prompts/${selectedPrompt.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      setShowEditModal(false)
      loadPrompts()
    } catch (e) { console.error(e) }
  }

  const deletePrompt = async (id: string) => {
    if (!confirm(t('prompts.deleteConfirm'))) return
    try {
      await fetch(`${API_URL}/api/prompts/${id}`, { method: 'DELETE' })
      loadPrompts()
    } catch (e) { console.error(e) }
  }

  const duplicatePrompt = async (id: string) => {
    try {
      await fetch(`${API_URL}/api/prompts/${id}/duplicate`, { method: 'POST' })
      loadPrompts()
    } catch (e) { console.error(e) }
  }

  const previewPrompt = async () => {
    if (!selectedPrompt) return
    try {
      const result = await fetchJson<{ data?: any }>(`${API_URL}/api/prompts/${selectedPrompt.id}/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variables: previewVariables })
      })
      setPreviewResult(result.data)
    } catch (e) { console.error(e) }
  }

  const openEditModal = (prompt: Prompt) => {
    setSelectedPrompt(prompt)
    setFormData({ name: prompt.name, systemPrompt: prompt.system_prompt, userPrompt: prompt.user_prompt, variables: prompt.variables || [] })
    setShowEditModal(true)
  }

  const openPreviewModal = (prompt: Prompt) => {
    setSelectedPrompt(prompt)
    setPreviewVariables({})
    setPreviewResult(null)
    setShowPreviewModal(true)
  }

  const addVariable = () => setFormData({ ...formData, variables: [...formData.variables, { name: '', type: 'text' as const }] })
  const updateVariable = (i: number, field: string, value: any) => { const v = [...formData.variables]; v[i] = { ...v[i], [field]: value }; setFormData({ ...formData, variables: v }) }
  const removeVariable = (i: number) => setFormData({ ...formData, variables: formData.variables.filter((_, idx) => idx !== i) })

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">{t('common.loading')}</div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/projects/${brandId}`} className="text-gray-500 hover:text-gray-700">← {t('common.back')}</Link>
          <h1 className="text-xl font-semibold">{t('prompts.title')}</h1>
        </div>
        <button onClick={() => { setFormData({ name: '', systemPrompt: '', userPrompt: '', variables: [] }); setShowCreateModal(true) }} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg">
          {t('prompts.create')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {prompts.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div><div className="font-medium">{p.name}</div><div className="text-sm text-gray-500">{t('prompts.version', { version: p.version })}</div></div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{p.is_active ? t('prompts.active') : t('prompts.inactive')}</span>
            </div>
            <div className="text-sm text-gray-600 line-clamp-2">{p.system_prompt}</div>
            <div className="text-xs text-gray-400">{t('prompts.variablesCount', { count: p.variables?.length || 0 })}</div>
            <div className="flex gap-2">
              <button onClick={() => openPreviewModal(p)} className="flex-1 px-3 py-1.5 text-sm bg-gray-100 rounded-lg">{t('prompts.preview')}</button>
              <button onClick={() => openEditModal(p)} className="flex-1 px-3 py-1.5 text-sm bg-gray-100 rounded-lg">{t('common.edit')}</button>
              <button onClick={() => duplicatePrompt(p.id)} className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg">📋</button>
              <button onClick={() => deletePrompt(p.id)} className="px-3 py-1.5 text-sm bg-red-100 text-red-600 rounded-lg">🗑️</button>
            </div>
          </div>
        ))}
        {prompts.length === 0 && <div className="col-span-full text-center text-gray-500 py-12">{t('prompts.noPrompts')}</div>}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">{t('prompts.createPrompt')}</h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('prompts.name')}</label><input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('prompts.systemPrompt')}</label><textarea value={formData.systemPrompt} onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })} rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('prompts.userPrompt')}</label><textarea value={formData.userPrompt} onChange={(e) => setFormData({ ...formData, userPrompt: e.target.value })} rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              <div>
                <div className="flex items-center justify-between mb-2"><label className="text-sm font-medium text-gray-700">{t('prompts.variables')}</label><button onClick={addVariable} className="text-sm text-blue-600">{t('prompts.addVariable')}</button></div>
                {formData.variables.map((v, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input value={v.name} onChange={(e) => updateVariable(i, 'name', e.target.value)} placeholder={t('prompts.variableName')} className="flex-1 px-3 py-2 border rounded-lg text-sm" />
                    <select value={v.type} onChange={(e) => updateVariable(i, 'type', e.target.value)} className="px-3 py-2 border rounded-lg text-sm"><option value="text">{t('prompts.text')}</option><option value="number">{t('prompts.number')}</option><option value="select">{t('prompts.select')}</option><option value="boolean">{t('prompts.boolean')}</option></select>
                    <button onClick={() => removeVariable(i)} className="px-3 py-2 text-red-600">✕</button>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">{t('common.cancel')}</button>
              <button onClick={createPrompt} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg">{t('common.create')}</button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">{t('prompts.editPrompt')}</h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('prompts.name')}</label><input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('prompts.systemPrompt')}</label><textarea value={formData.systemPrompt} onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })} rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('prompts.userPrompt')}</label><textarea value={formData.userPrompt} onChange={(e) => setFormData({ ...formData, userPrompt: e.target.value })} rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              <div>
                <div className="flex items-center justify-between mb-2"><label className="text-sm font-medium text-gray-700">{t('prompts.variables')}</label><button onClick={addVariable} className="text-sm text-blue-600">{t('prompts.addVariable')}</button></div>
                {formData.variables.map((v, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input value={v.name} onChange={(e) => updateVariable(i, 'name', e.target.value)} placeholder={t('prompts.variableName')} className="flex-1 px-3 py-2 border rounded-lg text-sm" />
                    <select value={v.type} onChange={(e) => updateVariable(i, 'type', e.target.value)} className="px-3 py-2 border rounded-lg text-sm"><option value="text">{t('prompts.text')}</option><option value="number">{t('prompts.number')}</option><option value="select">{t('prompts.select')}</option><option value="boolean">{t('prompts.boolean')}</option></select>
                    <button onClick={() => removeVariable(i)} className="px-3 py-2 text-red-600">✕</button>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowEditModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">{t('common.cancel')}</button>
              <button onClick={updatePrompt} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg">{t('common.save')}</button>
            </div>
          </div>
        </div>
      )}

      {showPreviewModal && selectedPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">{t('prompts.previewTitle', { name: selectedPrompt.name })}</h3>
            <div className="space-y-4">
              {selectedPrompt.variables?.map((v) => (
                <div key={v.name}><label className="block text-sm font-medium text-gray-700 mb-1">{v.name}</label><input value={previewVariables[v.name] || ''} onChange={(e) => setPreviewVariables({ ...previewVariables, [v.name]: e.target.value })} placeholder={v.description || v.name} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              ))}
              <button onClick={previewPrompt} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg">{t('prompts.generatePreview')}</button>
              {previewResult && (
                <div className="space-y-3">
                  <div><div className="text-sm font-medium text-gray-700 mb-1">{t('prompts.systemPrompt')}</div><div className="p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap">{previewResult.systemPrompt}</div></div>
                  <div><div className="text-sm font-medium text-gray-700 mb-1">{t('prompts.userPrompt')}</div><div className="p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap">{previewResult.userPrompt}</div></div>
                </div>
              )}
            </div>
            <div className="flex justify-end mt-6"><button onClick={() => setShowPreviewModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">{t('prompts.close')}</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
