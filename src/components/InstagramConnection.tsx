'use client'

import { useState, useEffect } from 'react'
import { API_URL } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { useToast } from '@/components/Toast'

interface InstagramHealth {
  connected: boolean
  status: string
  daysUntilExpiry: number | null
  permissions: {
    valid: boolean
    missing: string[]
  }
  businessAccount: {
    available: boolean
    accountId: string | null
    username: string | null
    pageName: string | null
  }
  publishing: {
    available: boolean
    lastSuccessfulPublish: string | null
    lastFailedPublish: string | null
    lastError: string | null
  }
}

interface InstagramConnectionProps {
  brandId: string
}

export function InstagramConnection({ brandId }: InstagramConnectionProps) {
  const { toast } = useToast()
  const [health, setHealth] = useState<InstagramHealth | null>(null)
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [disconnecting, setDisconnecting] = useState(false)
  const [validating, setValidating] = useState(false)

  const fetchHealth = async () => {
    try {
      const data = await fetchJson<{ data: InstagramHealth }>(
        `${API_URL}/api/instagram/auth/status/${brandId}`
      )
      setHealth(data.data)
    } catch (error) {
      console.error('Failed to fetch Instagram health:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHealth()
  }, [brandId])

  const handleConnect = async () => {
    setConnecting(true)
    try {
      const data = await fetchJson<{ data: { url: string } }>(
        `${API_URL}/api/instagram/auth/url?brandId=${brandId}`
      )
      window.location.href = data.data.url
    } catch (error) {
      toast('Failed to get Instagram auth URL', 'error')
      setConnecting(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await apiRequest(`/api/instagram/auth/refresh/${brandId}`, { method: 'POST' })
      toast('Token refreshed successfully')
      await fetchHealth()
    } catch (error) {
      toast('Failed to refresh token', 'error')
    } finally {
      setRefreshing(false)
    }
  }

  const handleDisconnect = async () => {
    setDisconnecting(true)
    try {
      await apiRequest(`/api/instagram/auth/disconnect/${brandId}`, { method: 'POST' })
      toast('Instagram disconnected')
      await fetchHealth()
    } catch (error) {
      toast('Failed to disconnect', 'error')
    } finally {
      setDisconnecting(false)
    }
  }

  const handleValidate = async () => {
    setValidating(true)
    try {
      const data = await fetchJson<{ data: { valid: boolean; reason?: string } }>(
        `${API_URL}/api/instagram/auth/validate/${brandId}`,
        { method: 'POST' }
      )
      if (data.data.valid) {
        toast('Instagram connection is valid')
      } else {
        toast(`Validation failed: ${data.data.reason}`, 'error')
      }
      await fetchHealth()
    } catch (error) {
      toast('Validation failed', 'error')
    } finally {
      setValidating(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl border p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-slate-200 rounded w-1/3"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
        </div>
      </div>
    )
  }

  const statusColors = {
    connected: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    disconnected: 'bg-slate-100 text-slate-600 border-slate-200',
    token_expired: 'bg-red-100 text-red-700 border-red-200',
    needs_reauthorization: 'bg-amber-100 text-amber-700 border-amber-200',
  }

  const statusLabels = {
    connected: 'Connected',
    disconnected: 'Disconnected',
    token_expired: 'Token Expired',
    needs_reauthorization: 'Needs Reauthorization',
  }

  return (
    <div className="bg-white rounded-xl border p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center">
            <span className="text-white text-lg">📸</span>
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-slate-800">Instagram</h3>
            <p className="text-[12px] text-slate-500">Publish carousels to Instagram</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-[12px] font-medium border ${statusColors[health?.status as keyof typeof statusColors] || statusColors.disconnected}`}>
          {statusLabels[health?.status as keyof typeof statusLabels] || 'Unknown'}
        </span>
      </div>

      {health?.connected ? (
        <div className="space-y-4">
          {/* Account Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-[11px] text-slate-500 mb-1">Account</p>
              <p className="text-[13px] font-medium text-slate-800">@{health.businessAccount.username}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-[11px] text-slate-500 mb-1">Page</p>
              <p className="text-[13px] font-medium text-slate-800">{health.businessAccount.pageName}</p>
            </div>
          </div>

          {/* Token Status */}
          <div className="p-3 bg-slate-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-slate-500 mb-1">Token Expiry</p>
                <p className="text-[13px] font-medium text-slate-800">
                  {health.daysUntilExpiry !== null
                    ? health.daysUntilExpiry > 0
                      ? `${health.daysUntilExpiry} days remaining`
                      : 'Expired'
                    : 'Unknown'}
                </p>
              </div>
              {health.permissions.valid ? (
                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[11px] font-medium rounded">Permissions OK</span>
              ) : (
                <span className="px-2 py-1 bg-red-100 text-red-700 text-[11px] font-medium rounded">
                  Missing: {health.permissions.missing.join(', ')}
                </span>
              )}
            </div>
          </div>

          {/* Publishing Status */}
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-[11px] text-slate-500 mb-2">Publishing</p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${health.publishing.available ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                <span className="text-[12px] text-slate-600">
                  {health.publishing.available ? 'Available' : 'Unavailable'}
                </span>
              </div>
              {health.publishing.lastSuccessfulPublish && (
                <span className="text-[11px] text-slate-500">
                  Last success: {new Date(health.publishing.lastSuccessfulPublish).toLocaleDateString()}
                </span>
              )}
            </div>
            {health.publishing.lastError && (
              <p className="mt-2 text-[11px] text-red-600">Last error: {health.publishing.lastError}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={handleValidate}
              disabled={validating}
              className="px-4 py-2 text-[12px] font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-50"
            >
              {validating ? 'Validating...' : 'Validate'}
            </button>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="px-4 py-2 text-[12px] font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 disabled:opacity-50"
            >
              {refreshing ? 'Refreshing...' : 'Refresh Token'}
            </button>
            <button
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="px-4 py-2 text-[12px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50"
            >
              {disconnecting ? 'Disconnecting...' : 'Disconnect'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-[13px] text-slate-600">
            Connect your Instagram Business account to publish carousels directly from MediaCore.
          </p>
          <button
            onClick={handleConnect}
            disabled={connecting}
            className="w-full px-4 py-3 text-[13px] font-medium text-white bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 rounded-lg hover:from-purple-700 hover:via-pink-700 hover:to-orange-600 disabled:opacity-50"
          >
            {connecting ? 'Connecting...' : 'Connect Instagram'}
          </button>
        </div>
      )}
    </div>
  )
}
