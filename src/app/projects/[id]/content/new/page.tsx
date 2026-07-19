'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { t } from '@/lib/i18n'

interface Prompt {
  id: string
  name: string
  system_prompt: string
  user_prompt: string
  variables: { name: string; type: string; description?: string }[]
}

export default function GenerateContent() {
  const params = useParams()
  const router = useRouter()
  const brandId = params.id as string
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [selectedPrompt, setSelectedPrompt] = useState<string>('')
  const [variables, setVariables] = useState<Record<string, string>>({})
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const loadPrompts = async () => {
    try {
      const res = await fetchJson<{ data?: Prompt[] }>(`${API_URL}/api/prompts/brand/${brandId}`)
      setPrompts(res.data || [])
      if (res.data && res.data.length > 0 && !selectedPrompt) {
        setSelectedPrompt(res.data[0].id)
      }
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  useEffect(() => {
    loadPrompts()
  }, [brandId])

  const selectedPromptData = prompts.find(p => p.id === selectedPrompt)

  const generate = async () => {
    if (!selectedPrompt) {
      setError(t('generate.pleaseSelectPrompt'))
      return
    }

    setGenerating(true)
    setError(null)
    setResult(null)

    try {
      const topic = Object.values(variables).join(' ')

      const res = await fetch(`${API_URL}/api/content/brand/${brandId}/generate-now`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic || undefined,
          promptId: selectedPrompt || undefined,
          variables: Object.keys(variables).length > 0 ? variables : undefined,
        })
      })

      const data = await res.json()

      if (data.success) {
        setResult(data.data)
      } else {
        setError(data.error || t('generate.generationFailed'))
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t('generate.networkError'))
    } finally {
      setGenerating(false)
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400">{t('common.loading')}</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/projects/${brandId}`} className="text-slate-400 hover:text-slate-600">← {t('common.back')}</Link>
        <h1 className="text-xl font-semibold">{t('generate.title')}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration */}
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="text-lg font-medium">{t('generate.configuration')}</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('generate.selectPrompt')}</label>
            <select
              value={selectedPrompt}
              onChange={(e) => setSelectedPrompt(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              {prompts.length === 0 ? (
                <option value="">{t('generate.noPromptsAvailable')}</option>
              ) : (
                prompts.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))
              )}
            </select>
          </div>

          {selectedPromptData && selectedPromptData.variables?.length > 0 && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">{t('generate.variables')}</label>
              {selectedPromptData.variables.map(v => (
                <div key={v.name}>
                  <label className="block text-xs text-gray-500 mb-1">{v.description || v.name}</label>
                  <input
                    value={variables[v.name] || ''}
                    onChange={(e) => setVariables({ ...variables, [v.name]: e.target.value })}
                    placeholder={v.name}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          {prompts.length === 0 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-700 mb-3">
                {t('generate.noPromptsConfigured')}
              </p>
              <div className="flex gap-2">
                <Link
                  href={`/projects/${brandId}/prompts`}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                >
                  {t('generate.createPromptFirst')}
                </Link>
                <button
                  onClick={() => loadPrompts()}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border rounded-lg hover:bg-slate-50"
                >
                  {t('common.refresh')}
                </button>
              </div>
            </div>
          )}

          <button
            onClick={generate}
            disabled={generating || !selectedPrompt}
            className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generating ? t('generate.generating') : t('generate.generateContent')}
          </button>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}
        </div>

        {/* Result */}
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-medium mb-4">{t('generate.result')}</h2>

          {result ? (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700 font-medium">{t('generate.generatedSuccessfully')}</p>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">{t('generate.status')}</label>
                <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded-full">
                  {result.status || 'pending_review'}
                </span>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">{t('generate.content')}</label>
                <div className="p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap max-h-64 overflow-y-auto">
                  {result.body || t('generate.noContentGenerated')}
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  href={`/projects/${brandId}/content/${result.id}`}
                  className="flex-1 px-4 py-2 text-sm text-center bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  {t('generate.viewContent')}
                </Link>
                <Link
                  href={`/projects/${brandId}/content`}
                  className="flex-1 px-4 py-2 text-sm text-center bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  {t('generate.goToContent')}
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12">
              <div className="text-4xl mb-3">✨</div>
              <p className="text-sm">{t('generate.configureAndGenerate')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
