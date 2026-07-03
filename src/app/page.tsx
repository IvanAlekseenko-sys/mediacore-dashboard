'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoOverview, demoContent } from '@/lib/demo'
import { StatCard, StatusBadge, Card, CardHeader, DemoBanner } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

interface ContentItem { id: string; body: string; status: string; brand_id: string; brands?: { name: string; slug: string }; created_at: string }

export default function MissionControl() {
  const [stats, setStats] = useState<any>(IS_CONFIGURED ? null : demoOverview)
  const [pendingContent, setPendingContent] = useState<ContentItem[]>(IS_CONFIGURED ? [] : demoContent.filter(c => c.status === 'pending_review'))
  const [loading, setLoading] = useState(IS_CONFIGURED)

  useEffect(() => {
    if (!IS_CONFIGURED) return
    const fetchData = async () => {
      try {
        const [overview, brandsData] = await Promise.all([
          fetchJson<{ data?: any }>(`${API_URL}/api/analytics/overview`),
          fetchJson<{ data?: any[] }>(`${API_URL}/api/brands`),
        ])
        setStats(overview.data)
        const allPending: ContentItem[] = []
        for (const brand of brandsData.data || []) {
          const contentData = await fetchJson<{ data?: any[] }>(`${API_URL}/api/content/brand/${brand.id}?status=pending_review`)
          for (const item of contentData.data || []) allPending.push({ ...item, brands: { name: brand.name, slug: brand.slug } })
        }
        setPendingContent(allPending)
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }
    fetchData()
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="text-slate-400 text-sm">Loading...</div></div>

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Projects" value={stats?.stats.projects || 0} color="blue" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" /></svg>} />
        <StatCard label="Needs Review" value={pendingContent.length} color="yellow" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>} />
        <StatCard label="Published" value={stats?.stats.contentPublished || 0} color="green" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
        <StatCard label="AI Cost" value={`$${((stats?.stats.aiCostCents || 0) / 100).toFixed(2)}`} color="slate" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Review Queue */}
        <Card className="col-span-2">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-[14px] font-semibold text-slate-800">Review Queue</h2>
            <Link href="/queue" className="text-[12px] font-medium text-indigo-600 hover:text-indigo-700">View All →</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {pendingContent.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-5 h-5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 13l4 4L19 7" /></svg>
                </div>
                <p className="text-[13px] text-slate-500">All caught up — nothing needs review</p>
              </div>
            ) : pendingContent.slice(0, 5).map((item) => (
              <Link key={item.id} href={`/projects/${item.brand_id}/content/${item.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                <div className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[12px] font-medium text-indigo-600">{item.brands?.name}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-[13px] text-slate-700 truncate">{item.body}</p>
                </div>
                <span className="text-[11px] text-slate-400 flex-shrink-0">{formatRelative(item.created_at)}</span>
                <svg className="w-4 h-4 text-slate-300 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7" /></svg>
              </Link>
            ))}
          </div>
        </Card>

        {/* Activity */}
        <Card>
          <div className="px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-[14px] font-semibold text-slate-800">Recent Activity</h2>
          </div>
          <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
            {stats?.recentActivity?.slice(0, 6).map((item: any, i: number) => (
              <div key={i} className="px-5 py-3">
                <div className="flex items-start gap-3">
                  <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${item.status === 'published' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-slate-800">{item.brands?.name}</p>
                    <p className="text-[12px] text-slate-500 mt-0.5">{item.platform} · {formatRelative(item.created_at)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h2 className="text-[14px] font-semibold text-slate-800">Quick Actions</h2>
        </div>
        <div className="p-5 flex gap-3">
          <Link href="/queue" className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg text-[13px] font-medium hover:bg-indigo-700 transition-colors shadow-sm">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 4v16m8-8H4" /></svg>
            Generate Content
          </Link>
          <Link href="/projects" className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-slate-700 border border-slate-200 rounded-lg text-[13px] font-medium hover:bg-slate-50 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            Manage Projects
          </Link>
          <Link href="/calendar" className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-slate-700 border border-slate-200 rounded-lg text-[13px] font-medium hover:bg-slate-50 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
            Calendar
          </Link>
        </div>
      </Card>
    </div>
  )
}
