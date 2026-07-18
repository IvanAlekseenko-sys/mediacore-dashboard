'use client'

import { useState, useEffect } from 'react'
import { API_URL } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'

interface PublishingStats {
  total: number
  queued: number
  publishing: number
  succeeded: number
  failed: number
  cancelled: number
  retryScheduled: number
}

interface PublishingJob {
  id: string
  brand_id: string
  content_id: string
  platform: string
  status: string
  created_at: string
  last_error?: string
}

interface PublishingStatusProps {
  brandId?: string
}

export function PublishingStatus({ brandId }: PublishingStatusProps) {
  const [stats, setStats] = useState<PublishingStats | null>(null)
  const [queue, setQueue] = useState<PublishingJob[]>([])
  const [failed, setFailed] = useState<PublishingJob[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      const params = brandId ? `?brand_id=${brandId}` : ''
      const data = await fetchJson<{ data: { stats: PublishingStats; queue: PublishingJob[]; failed: PublishingJob[] } }>(
        `${API_URL}/api/publishing/stats${params}`
      )
      setStats(data.data.stats)
      setQueue(data.data.queue)
      setFailed(data.data.failed)
    } catch (error) {
      console.error('Failed to fetch publishing status:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 30000) // Refresh every 30s
    return () => clearInterval(interval)
  }, [brandId])

  if (loading) {
    return (
      <div className="bg-white rounded-xl border p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-16 bg-slate-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-slate-800">Publishing Queue</h3>
        <button onClick={fetchData} className="text-[12px] text-slate-500 hover:text-slate-700">
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-4">
        <div className="p-3 bg-slate-50 rounded-lg">
          <p className="text-[11px] text-slate-500 mb-1">Queued</p>
          <p className="text-[20px] font-bold text-slate-800">{stats?.queued || 0}</p>
        </div>
        <div className="p-3 bg-blue-50 rounded-lg">
          <p className="text-[11px] text-blue-600 mb-1">Running</p>
          <p className="text-[20px] font-bold text-blue-700">{stats?.publishing || 0}</p>
        </div>
        <div className="p-3 bg-emerald-50 rounded-lg">
          <p className="text-[11px] text-emerald-600 mb-1">Succeeded</p>
          <p className="text-[20px] font-bold text-emerald-700">{stats?.succeeded || 0}</p>
        </div>
        <div className="p-3 bg-red-50 rounded-lg">
          <p className="text-[11px] text-red-600 mb-1">Failed</p>
          <p className="text-[20px] font-bold text-red-700">{stats?.failed || 0}</p>
        </div>
      </div>

      {/* Recent Queue */}
      {queue.length > 0 && (
        <div>
          <p className="text-[12px] font-medium text-slate-600 mb-2">Recent Queue</p>
          <div className="space-y-2">
            {queue.slice(0, 5).map(job => (
              <div key={job.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <span className="text-[12px] text-slate-600">{job.platform}</span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {new Date(job.created_at).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Failed Jobs */}
      {failed.length > 0 && (
        <div>
          <p className="text-[12px] font-medium text-red-600 mb-2">Failed Jobs</p>
          <div className="space-y-2">
            {failed.slice(0, 3).map(job => (
              <div key={job.id} className="p-2 bg-red-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-red-700">{job.platform}</span>
                  <span className="text-[11px] text-red-500">
                    {new Date(job.created_at).toLocaleTimeString()}
                  </span>
                </div>
                {job.last_error && (
                  <p className="text-[11px] text-red-600 mt-1 truncate">{job.last_error}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {queue.length === 0 && failed.length === 0 && (
        <p className="text-[12px] text-slate-500 text-center py-4">No jobs in queue</p>
      )}
    </div>
  )
}
