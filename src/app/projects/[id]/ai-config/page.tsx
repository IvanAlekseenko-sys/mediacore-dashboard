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
  fallbackProvider?: string
  fallbackModel?: string
  retryPolicy: {
    maxRetries: number
    retryDelay: number
    backoffMultiplier: number
  }
  limits: {
    dailyTokenLimit: number
    dailyCostLimit: number
    requestsPerMinute: number
  }
}

interface Model {
  id: string
  name: string
  type: string
}

interface Provider {
  id: string
  name: string
  available: boolean
}

export default function AIConfigPage() {
  const params = useParams()
  const brandId = params.id as string
  const [config, setConfig] = useState<AIConfig | null>(null)
  const [models, setModels] = useState<Model[]>([])
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [usageStats, setUsageStats] = useState<any>(null)

  useEffect(() => {
    loadData()
  }, [brandId])

  const loadData = async () => {
    try {
      const [configResult, modelsResult, providersResult, usageResult] = await Promise.all([
        fetchJson<{ data?: AIConfig }>(`${API_URL}/api/ai/config/brand/${brandId}`),
        fetchJson<{ data?: Model[] }>(`${API_URL}/api/ai/config/models`),
        fetchJson<{ data?: Provider[] }>(`${API_URL}/api/ai/config/providers`),
        fetchJson<{ data?: any }>(`${API_URL}/api/ai/config/brand/${brandId}/usage`),
      ])
      setConfig(configResult.data || null)
      setModels(modelsResult.data || [])
      setProviders(providersResult.data || [])
      setUsageStats(usageResult.data || null)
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
        `${API_URL}/api/ai/config/brand/${brandId}/test`,
        { method: 'POST' }
      )
      setTestResult(result.data || null)
    } finally { setTesting(false) }
  }

  const updateConfig = (field: string, value: any) => {
    if (!config) return
    setConfig({ ...config, [field]: value })
  }

  const updateRetryPolicy = (field: string, value: any) => {
    if (!config) return
    setConfig({
      ...config,
      retryPolicy: { ...config.retryPolicy, [field]: value }
    })
  }

  const updateLimits = (field: string, value: any) => {
    if (!config) return
    setConfig({
      ...config,
      limits: { ...config.limits, [field]: value }
    })
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/projects/${brandId}`} className="text-gray-500 hover:text-gray-700">← Back</Link>
          <h1 className="text-xl font-semibold">AI Configuration</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={testConnection}
            disabled={testing}
            className="px-4 py-2 text-sm bg-gray-100 rounded-lg disabled:opacity-50"
          >
            {testing ? 'Testing...' : 'Test Connection'}
          </button>
          <button
            onClick={saveConfig}
            disabled={saving}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </div>

      {/* Test Result */}
      {testResult && (
        <div className={`p-4 rounded-lg ${testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          <div className={`text-sm font-medium ${testResult.success ? 'text-green-800' : 'text-red-800'}`}>
            {testResult.success ? 'Connection Successful' : 'Connection Failed'}
          </div>
          <div className={`text-sm ${testResult.success ? 'text-green-700' : 'text-red-700'}`}>
            {testResult.message}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Provider Settings */}
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="text-lg font-medium">Provider Settings</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Provider</label>
            <select
              value={config?.provider || ''}
              onChange={(e) => updateConfig('provider', e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              {providers.map((p) => (
                <option key={p.id} value={p.id} disabled={!p.available}>
                  {p.name} {!p.available && '(Not configured)'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
            <select
              value={config?.model || ''}
              onChange={(e) => updateConfig('model', e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              {models.filter(m => m.type === 'text').map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Temperature: {config?.temperature || 0.7}
            </label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={config?.temperature || 0.7}
              onChange={(e) => updateConfig('temperature', parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Precise (0)</span>
              <span>Creative (2)</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Tokens</label>
            <input
              type="number"
              value={config?.maxTokens || 1000}
              onChange={(e) => updateConfig('maxTokens', parseInt(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
        </div>

        {/* Fallback Settings */}
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="text-lg font-medium">Fallback Provider</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fallback Provider</label>
            <select
              value={config?.fallbackProvider || ''}
              onChange={(e) => updateConfig('fallbackProvider', e.target.value || undefined)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">None</option>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fallback Model</label>
            <select
              value={config?.fallbackModel || ''}
              onChange={(e) => updateConfig('fallbackModel', e.target.value || undefined)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">None</option>
              {models.filter(m => m.type === 'text').map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Retry Policy */}
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="text-lg font-medium">Retry Policy</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Retries</label>
            <input
              type="number"
              value={config?.retryPolicy?.maxRetries || 3}
              onChange={(e) => updateRetryPolicy('maxRetries', parseInt(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Retry Delay (ms)</label>
            <input
              type="number"
              value={config?.retryPolicy?.retryDelay || 1000}
              onChange={(e) => updateRetryPolicy('retryDelay', parseInt(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Backoff Multiplier</label>
            <input
              type="number"
              step="0.1"
              value={config?.retryPolicy?.backoffMultiplier || 2}
              onChange={(e) => updateRetryPolicy('backoffMultiplier', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
        </div>

        {/* Limits */}
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="text-lg font-medium">Limits</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Daily Token Limit</label>
            <input
              type="number"
              value={config?.limits?.dailyTokenLimit || 100000}
              onChange={(e) => updateLimits('dailyTokenLimit', parseInt(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Daily Cost Limit (cents)</label>
            <input
              type="number"
              value={config?.limits?.dailyCostLimit || 1000}
              onChange={(e) => updateLimits('dailyCostLimit', parseInt(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Requests per Minute</label>
            <input
              type="number"
              value={config?.limits?.requestsPerMinute || 60}
              onChange={(e) => updateLimits('requestsPerMinute', parseInt(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
        </div>
      </div>

      {/* Usage Stats */}
      {usageStats && (
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-medium mb-4">Usage Statistics</h2>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{usageStats.totalTokens.toLocaleString()}</div>
              <div className="text-sm text-gray-500">Total Tokens</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">${(usageStats.totalCost / 100).toFixed(2)}</div>
              <div className="text-sm text-gray-500">Total Cost</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{usageStats.requests}</div>
              <div className="text-sm text-gray-500">Requests</div>
            </div>
          </div>
          {Object.keys(usageStats.byModel).length > 0 && (
            <div>
              <div className="text-sm font-medium text-gray-700 mb-2">By Model</div>
              <div className="space-y-2">
                {Object.entries(usageStats.byModel).map(([model, stats]: [string, any]) => (
                  <div key={model} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">{model}</span>
                    <span className="text-sm text-gray-500">
                      {stats.tokens.toLocaleString()} tokens · ${(stats.cost / 100).toFixed(2)} · {stats.requests} requests
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
