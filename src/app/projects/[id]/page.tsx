'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, demoContent, demoSchedules, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useToast } from '@/components/Toast'
import { StatCard, StatusBadge, Card, CardHeader, DemoBanner } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

const NAV_ITEMS = [
  { href: 'content', label: 'Content', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  { href: 'prompts', label: 'Prompts', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' },
  { href: 'ai-config', label: 'AI Config', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
  { href: 'assets', label: 'Assets', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { href: 'schedules', label: 'Schedules', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  { href: 'settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
]

export default function ProjectDashboard() {
  const params = useParams()
  const { toast } = useToast()
  const brandId = params.id as string
  const [brand, setBrand] = useState<any>(null)
  const [content, setContent] = useState<any[]>([])
  const [schedules, setSchedules] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actionMenu, setActionMenu] = useState<string | null>(null)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      const b = demoBrands.find((x) => x.id === brandId)
      setBrand(b || demoBrands[0])
      setContent(demoContent.filter((c) => c.brand_id === (b?.id || brandId)))
      setSchedules(demoSchedules.filter((s) => s.brand_id === (b?.id || brandId)))
      setLoading(false)
      return
    }
    const f = async () => {
      try {
        const [b, c] = await Promise.all([
          fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`),
          fetchJson<{ data?: any[] }>(`${API_URL}/api/content/brand/${brandId}`),
        ])
        setBrand(b.data); setContent(c.data || [])
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }
    f()
  }, [brandId])

  const approveContent = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      await apiRequest(`/api/content/${id}/approve`, { method: 'POST' })
      setContent(content.map(c => c.id === id ? { ...c, status: 'approved' } : c))
    } catch (e) {
      console.error(e)
    }
  }
  const deleteContent = async (id: string) => {
    if (!IS_CONFIGURED) {
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (!confirm('Delete this content permanently?')) return
    try {
      await apiRequest(`/api/content/${id}`, { method: 'DELETE' })
      setContent(content.filter(c => c.id !== id))
    } catch (e) {
      console.error(e)
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-[13px]">Loading...</div>

  const pending = content.filter((c) => c.status === 'pending_review').length
  const approved = content.filter((c) => c.status === 'approved').length
  const published = content.filter((c) => c.status === 'published').length
  const failed = content.filter((c) => c.status === 'failed').length

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href="/projects" className="text-[12px] text-slate-400 hover:text-slate-600 transition-colors">← Projects</Link>
          <h1 className="text-[20px] font-bold text-slate-900 mt-1">{brand?.name || 'Project'}</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">{brand?.config?.content?.niche || 'General'} · {brand?.config?.publishing?.platforms?.filter((p: any) => p.enabled).length || 0} platform(s)</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/projects/${brandId}/content/new`} className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Generate
          </Link>
        </div>
      </div>

      {/* Project Navigation */}
      <div className="flex gap-1 bg-slate-100 rounded-lg p-1 overflow-x-auto">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={`/projects/${brandId}/${item.href}`}
            className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-slate-600 rounded-lg hover:bg-white hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d={item.icon} /></svg>
            {item.label}
          </Link>
        ))}
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Pending Review" value={pending} color="yellow" href={`/projects/${brandId}/content?status=pending_review`} />
        <StatCard label="Approved" value={approved} color="blue" href={`/projects/${brandId}/content?status=approved`} />
        <StatCard label="Published" value={published} color="green" href={`/projects/${brandId}/content?status=published`} />
        <StatCard label="Failed" value={failed} color="red" href={`/projects/${brandId}/content?status=failed`} />
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3">
        <Link href={`/projects/${brandId}/content`} className="flex-1 bg-white rounded-xl border border-slate-200 p-4 hover:border-indigo-300 hover:shadow-sm transition-all text-center">
          <div className="text-2xl mb-1">📚</div>
          <div className="text-[13px] font-medium text-slate-700">Content Library</div>
          <div className="text-[11px] text-slate-400">View all content</div>
        </Link>
        <Link href={`/projects/${brandId}/content/new`} className="flex-1 bg-white rounded-xl border border-slate-200 p-4 hover:border-indigo-300 hover:shadow-sm transition-all text-center">
          <div className="text-2xl mb-1">✨</div>
          <div className="text-[13px] font-medium text-slate-700">Generate New</div>
          <div className="text-[11px] text-slate-400">Create content</div>
        </Link>
        <Link href={`/projects/${brandId}/prompts`} className="flex-1 bg-white rounded-xl border border-slate-200 p-4 hover:border-indigo-300 hover:shadow-sm transition-all text-center">
          <div className="text-2xl mb-1">💬</div>
          <div className="text-[13px] font-medium text-slate-700">Prompts</div>
          <div className="text-[11px] text-slate-400">Manage prompts</div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Content */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-slate-800">Recent Content</h2>
              <Link href={`/projects/${brandId}/content`} className="text-[12px] font-medium text-indigo-600 hover:text-indigo-700">View All →</Link>
            </div>
          </CardHeader>
          <div className="divide-y divide-slate-100">
            {content.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <div className="text-3xl mb-2">📝</div>
                <div className="text-[13px] text-slate-500">No content yet</div>
                <Link href={`/projects/${brandId}/content/new`} className="mt-2 inline-block text-[12px] text-indigo-600 hover:text-indigo-700">Generate your first content →</Link>
              </div>
            ) : content.slice(0, 5).map((item: any) => (
              <div key={item.id} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors group">
                <Link href={`/projects/${brandId}/content/${item.id}`} className="flex-1 min-w-0 mr-3">
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={item.status} />
                    <span className="text-[11px] text-slate-400">{formatRelative(item.created_at)}</span>
                  </div>
                  <p className="text-[13px] text-slate-700 truncate">{item.body?.substring(0, 60)}...</p>
                </Link>
                <div className="relative">
                  <button onClick={() => setActionMenu(actionMenu === item.id ? null : item.id)} className="p-1 text-slate-400 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" /></svg>
                  </button>
                  {actionMenu === item.id && (
                    <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-slate-200 z-50 py-1">
                      <Link href={`/projects/${brandId}/content/${item.id}`} className="block px-3 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50">Open</Link>
                      {item.status === 'pending_review' && <button onClick={() => { approveContent(item.id); setActionMenu(null) }} className="block w-full text-left px-3 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50">Approve</button>}
                      <Link href={`/projects/${brandId}/content/${item.id}`} className="block px-3 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50">Duplicate</Link>
                      <button onClick={() => { deleteContent(item.id); setActionMenu(null) }} className="block w-full text-left px-3 py-1.5 text-[12px] text-red-600 hover:bg-red-50">Delete</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Schedules */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-slate-800">Schedules</h2>
              <Link href={`/projects/${brandId}/schedules`} className="text-[12px] font-medium text-indigo-600 hover:text-indigo-700">Manage →</Link>
            </div>
          </CardHeader>
          <div className="divide-y divide-slate-100">
            {schedules.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <div className="text-3xl mb-2">⏰</div>
                <div className="text-[13px] text-slate-500">No schedules configured</div>
                <Link href={`/projects/${brandId}/schedules`} className="mt-2 inline-block text-[12px] text-indigo-600 hover:text-indigo-700">Create your first schedule →</Link>
              </div>
            ) : schedules.map((s: any) => (
              <div key={s.id} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-[12px] font-medium text-slate-600 capitalize">{s.platform.charAt(0).toUpperCase()}</span>
                  <div>
                    <p className="text-[13px] font-medium text-slate-800 capitalize">{s.platform}</p>
                    <p className="text-[11px] text-slate-500">{s.cron_expression} · {s.timezone}</p>
                  </div>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">Active</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
