'use client'

import { useState, useEffect } from 'react'
import { API_URL } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'

interface ConnectorHealthData {
  projectId: string
  projectName: string
  overall: 'healthy' | 'degraded' | 'unhealthy' | 'disconnected'
  issues: string[]
  connectors: Array<{
    connector: string
    status: string
    authentication: {
      connected: boolean
      daysUntilExpiry: number | null
    }
    publishing: {
      available: boolean
    }
  }>
}

export function ConnectorHealth() {
  const [health, setHealth] = useState<ConnectorHealthData[]>([])
  const [loading, setLoading] = useState(true)

  const fetchHealth = async () => {
    try {
      const data = await fetchJson<{ data: ConnectorHealthData[] }>(
        `${API_URL}/api/mission-control/connectors`
      )
      setHealth(data.data)
    } catch (error) {
      console.error('Failed to fetch connector health:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHealth()
    const interval = setInterval(fetchHealth, 60000) // Refresh every 60s
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="bg-white rounded-xl border p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-slate-200 rounded w-1/3"></div>
          <div className="space-y-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-12 bg-slate-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const statusColors = {
    healthy: 'bg-emerald-100 text-emerald-700',
    degraded: 'bg-amber-100 text-amber-700',
    unhealthy: 'bg-red-100 text-red-700',
    disconnected: 'bg-slate-100 text-slate-600',
  }

  const statusDots = {
    healthy: 'bg-emerald-500',
    degraded: 'bg-amber-500',
    unhealthy: 'bg-red-500',
    disconnected: 'bg-slate-400',
  }

  return (
    <div className="bg-white rounded-xl border p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-slate-800">Connector Health</h3>
        <button onClick={fetchHealth} className="text-[12px] text-slate-500 hover:text-slate-700">
          Refresh
        </button>
      </div>

      {health.length === 0 ? (
        <p className="text-[12px] text-slate-500 text-center py-4">No active projects</p>
      ) : (
        <div className="space-y-3">
          {health.map(project => (
            <div key={project.projectId} className="p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${statusDots[project.overall]}`}></div>
                  <span className="text-[13px] font-medium text-slate-800">{project.projectName}</span>
                </div>
                <span className={`px-2 py-1 rounded text-[11px] font-medium ${statusColors[project.overall]}`}>
                  {project.overall}
                </span>
              </div>
              {project.issues.length > 0 && (
                <div className="mt-2 space-y-1">
                  {project.issues.map((issue, i) => (
                    <p key={i} className="text-[11px] text-amber-600">⚠️ {issue}</p>
                  ))}
                </div>
              )}
              <div className="flex gap-4 mt-2">
                {project.connectors.map(connector => (
                  <div key={connector.connector} className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500 capitalize">{connector.connector}:</span>
                    <div className={`w-1.5 h-1.5 rounded-full ${connector.authentication.connected ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                    <span className="text-[11px] text-slate-600">
                      {connector.authentication.connected
                        ? connector.authentication.daysUntilExpiry !== null
                          ? `${connector.authentication.daysUntilExpiry}d`
                          : 'Connected'
                        : 'Disconnected'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
