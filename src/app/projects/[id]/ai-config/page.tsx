'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'

interface AIConfig {
  provider: string
  model: string
  temperature: number
  maxTokens: number
  systemPrompt?: string
  fallbackProvider?: string
  fallbackModel?: string
  retryPolicy: { maxRetries: number; retryDelay: number; backoffMultiplier: number }
  limits: { dailyTokenLimit: number; dailyCostLimit: number; monthlyCostLimit?: number; requestsPerMinute: number }
}

interface ModelDetails {
  id: string
  displayName: string
  description: string
  inputPrice: number
  cachedInputPrice: number
  outputPrice: number
  contextWindow: number
  maxOutputTokens: number
  knowledgeCutoff: string
  modalities: string[]
  reasoning: boolean
  streaming: boolean
  functionCalling: boolean
  structuredOutputs: boolean
}

interface UsageStats {
  totalTokens: number
  totalCost: number
  requests: number
  byModel: Record<string, { tokens: number; cost: number; requests: number }>
}

const CREATIVITY_LABELS: Record<number, string> = {
  0: 'Very Precise',
  0.3: 'Precise',
  0.7: 'Balanced',
  1.2: 'Creative',
  1.8: 'Very Creative',
}

function getCreativityLabel(temp: number): string {
  if (temp <= 0.15) return 'Very Precise'
  if (temp <= 0.5) return 'Precise'
  if (temp <= 0.9) return 'Balanced'
  if (temp <= 1.5) return 'Creative'
  return 'Very Creative'
}

export default function AIConfigPage() {
  const params = useParams()
  const brandId = params.id as string
  const [config, setConfig] = useState<AIConfig | null>(null)
  const [modelDetails, setModelDetails] = useState<ModelDetails | null>(null)
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  useEffect(() => { loadData() }, [brandId])

  const loadData = async () => {
    try {
      const configRes = await fetchJson<{ data?: AIConfig }>(`${API_URL}/api/ai/config/brand/${brandId}`)
      const cfg = configRes.data
      setConfig(cfg || null)

      const modelId = cfg?.model || 'gpt-5.4-mini'
      const [modelRes, usageRes] = await Promise.all([
        fetchJson<{ data?: ModelDetails }>(`${API_URL}/api/ai/config/models/${modelId}`),
        fetchJson<{ data?: UsageStats }>(`${API_URL}/api/ai/config/brand/${brandId}/usage`),
      ])
      setModelDetails(modelRes.data || null)
      setUsageStats(usageRes.data || null)
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  const saveConfig = async () => {
    if (!config) return
    setSaving(true)
    try {
      await fetch(`${API_URL}/api/ai/config/brand/${brandId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })
    } finally { setSaving(false) }
  }

  const testConnection = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      const result = await fetchJson<{ data?: { success: boolean; message: string } }>(
        `${API_URL}/api/ai/config/brand/${brandId}/test`, { method: 'POST' }
      )
      setTestResult(result.data || null)
    } finally { setTesting(false) }
  }

  const formatCost = (cents: number) => {
    const dollars = cents / 100
    if (dollars < 0.01) return '<$0.01'
    return `$${dollars.toFixed(2)}`
  }

  const formatTokens = (tokens: number) => {
    if (tokens < 1000) return tokens.toString()
    if (tokens < 1000000) return `${(tokens / 1000).toFixed(1)}K`
    return `${(tokens / 1000000).toFixed(2)}M`
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>

  const dailyBudget = config?.limits?.dailyCostLimit || 20
  const monthlyBudget = config?.limits?.monthlyCostLimit || 500
  const todayCost = usageStats?.totalCost || 0
  const dailyRemaining = Math.max(0, dailyBudget - todayCost)
  const dailyPercent = dailyBudget > 0 ? Math.min(100, (todayCost / dailyBudget) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/projects/${brandId}`} className="text-gray-500 hover:text-gray-700">← Back</Link>
          <h1 className="text-xl font-semibold">AI Configuration</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={testConnection} disabled={testing} className="px-4 py-2 text-sm bg-gray-100 rounded-lg disabled:opacity-50">
            {testing ? 'Testing...' : 'Test Connection'}
          </button>
          <button onClick={saveConfig} disabled={saving} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg disabled:opacity-50">
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* Test Result */}
      {testResult && (
        <div className={`p-4 rounded-lg ${testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          <div className={`text-sm font-medium ${testResult.success ? 'text-green-800' : 'text-red-800'}`}>
            {testResult.success ? '✓ Connection Successful' : '✗ Connection Failed'}
          </div>
          <div className={`text-sm mt-1 ${testResult.success ? 'text-green-700' : 'text-red-700'}`}>{testResult.message}</div>
        </div>
      )}

      {/* Current Model Info */}
      {modelDetails && (
        <div className="bg-white rounded-xl border p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-medium">Current Model</h2>
              <p className="text-sm text-gray-500">{modelDetails.description}</p>
            </div>
            <span className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full font-medium">{modelDetails.displayName}</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-xs text-gray-500">Context Window</div>
              <div className="text-sm font-medium">{(modelDetails.contextWindow / 1000).toFixed(0)}K tokens</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-xs text-gray-500">Maximum Output</div>
              <div className="text-sm font-medium">{(modelDetails.maxOutputTokens / 1000).toFixed(0)}K tokens</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-xs text-gray-500">Input Price</div>
              <div className="text-sm font-medium">${modelDetails.inputPrice}/1M tokens</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-xs text-gray-500">Output Price</div>
              <div className="text-sm font-medium">${modelDetails.outputPrice}/1M tokens</div>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            {modelDetails.reasoning && <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">Reasoning</span>}
            {modelDetails.streaming && <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">Streaming</span>}
            {modelDetails.functionCalling && <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">Functions</span>}
            {modelDetails.structuredOutputs && <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded">Structured Output</span>}
          </div>
        </div>
      )}

      {/* Usage Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border p-4">
          <div className="text-xs text-gray-500">Today's Cost</div>
          <div className="text-xl font-bold text-blue-600">{formatCost(todayCost)}</div>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <div className="text-xs text-gray-500">Today's Tokens</div>
          <div className="text-xl font-bold">{formatTokens(usageStats?.totalTokens || 0)}</div>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <div className="text-xs text-gray-500">Requests</div>
          <div className="text-xl font-bold">{usageStats?.requests || 0}</div>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <div className="text-xs text-gray-500">Daily Budget</div>
          <div className="text-xl font-bold">{formatCost(dailyRemaining)} left</div>
        </div>
      </div>

      {/* Budget Progress */}
      <div className="bg-white rounded-xl border p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Daily Budget Usage</span>
          <span className="text-sm text-gray-500">{dailyPercent.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div className={`h-2 rounded-full ${dailyPercent > 80 ? 'bg-red-500' : dailyPercent > 50 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${dailyPercent}%` }} />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{formatCost(todayCost)} spent</span>
          <span>{formatCost(dailyBudget)} limit</span>
        </div>
      </div>

      {/* Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="text-lg font-medium">Model Settings</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
            <select value={config?.model || ''} onChange={(e) => setConfig({ ...config!, model: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
              <option value="gpt-5.4-mini">GPT-5.4 Mini — $0.75/$4.50 per 1M tokens</option>
              <option value="gpt-5.4">GPT-5.4 — $2.50/$10.00 per 1M tokens</option>
              <option value="gpt-4o">GPT-4o — $2.50/$10.00 per 1M tokens</option>
              <option value="gpt-4o-mini">GPT-4o Mini — $0.15/$0.60 per 1M tokens</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Creativity — {getCreativityLabel(config?.temperature || 0.8)}
            </label>
            <input type="range" min="0" max="2" step="0.1" value={config?.temperature || 0.8}
              onChange={(e) => setConfig({ ...config!, temperature: parseFloat(e.target.value) })} className="w-full" />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Precise</span>
              <span className="text-gray-400">Temperature: {config?.temperature || 0.8}</span>
              <span>Creative</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">Controls how creative or deterministic the AI responses are.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Maximum Response Length
              <span className="text-gray-400 font-normal ml-2">({config?.maxTokens || 2000} tokens)</span>
            </label>
            <input type="number" value={config?.maxTokens || 2000}
              onChange={(e) => setConfig({ ...config!, maxTokens: parseInt(e.target.value) })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <p className="text-xs text-gray-400 mt-1">Limits the maximum size of AI responses.</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="text-lg font-medium">Budget Limits</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Daily Budget</label>
            <div className="flex items-center gap-2">
              <span className="text-lg font-medium">$</span>
              <input type="number" step="0.01" value={((config?.limits?.dailyCostLimit || 20) / 100).toFixed(2)}
                onChange={(e) => setConfig({ ...config!, limits: { ...config!.limits, dailyCostLimit: Math.round(parseFloat(e.target.value) * 100) } })}
                className="w-24 px-3 py-2 border rounded-lg text-sm" />
              <span className="text-sm text-gray-500">/ day</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Budget</label>
            <div className="flex items-center gap-2">
              <span className="text-lg font-medium">$</span>
              <input type="number" step="0.01" value={((config?.limits?.monthlyCostLimit || 500) / 100).toFixed(2)}
                onChange={(e) => setConfig({ ...config!, limits: { ...config!.limits, monthlyCostLimit: Math.round(parseFloat(e.target.value) * 100) } })}
                className="w-24 px-3 py-2 border rounded-lg text-sm" />
              <span className="text-sm text-gray-500">/ month</span>
            </div>
          </div>
          <div className="pt-2 border-t">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>Rate Limit</span>
              <span className="font-medium text-gray-700">{config?.limits?.requestsPerMinute || 30} req/min</span>
              <span className="text-xs text-gray-400">(Not enforced)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
