'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, demoContent, demoSchedules } from '@/lib/demo'
import { StatCard, StatusBadge, Card, CardHeader, DemoBanner } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

export default function ProjectDashboard() {
  const params = useParams()
  const brandId = params.id as string
  const [brand, setBrand] = useState<any>(null)
  const [content, setContent] = useState<any[]>([])
  const [schedules, setSchedules] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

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

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-[13px]">Loading...</div>

  const pending = content.filter((c) => c.status === 'pending_review').length
  const approved = content.filter((c) => c.status === 'approved').length
  const published = content.filter((c) => c.status === 'published').length
  const failed = content.filter((c) => c.status === 'failed').length

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      <div className="flex items-center justify-between">
        <div>
          <Link href="/projects" className="text-[12px] text-slate-400 hover:text-slate-600 transition-colors">← Projects</Link>
          <h1 className="text-[20px] font-bold text-slate-900 mt-1">{brand?.name || 'Project'}</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">{brand?.config?.content?.niche || 'General'} · {brand?.config?.publishing?.platforms?.filter((p: any) => p.enabled).length || 0} platform(s)</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/projects/${brandId}/content/new`} className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Generate Content
          </Link>
          <Link href={`/projects/${brandId}/settings`} className="inline-flex items-center gap-2 px-3 py-1.5 text-[12px] font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.213-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.213-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.213.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.213.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" /><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Settings
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Pending Review" value={pending} color="yellow" href={`/projects/${brandId}/content?status=pending_review`} />
        <StatCard label="Approved" value={approved} color="blue" href={`/projects/${brandId}/content?status=approved`} />
        <StatCard label="Published" value={published} color="green" href={`/projects/${brandId}/content?status=published`} />
        <StatCard label="Failed" value={failed} color="red" href={`/projects/${brandId}/content?status=failed`} />
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-slate-800">Recent Content</h2>
              <Link href={`/projects/${brandId}/content`} className="text-[12px] font-medium text-indigo-600 hover:text-indigo-700">View All →</Link>
            </div>
          </CardHeader>
          <div className="divide-y divide-slate-100">
            {content.length === 0 ? (
              <div className="px-5 py-10 text-center text-[13px] text-slate-400">No content yet</div>
            ) : content.slice(0, 5).map((item: any) => (
              <Link key={item.id} href={`/projects/${brandId}/content/${item.id}`} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors">
                <p className="text-[13px] text-slate-700 truncate flex-1 mr-3">{item.body?.substring(0, 70)}...</p>
                <StatusBadge status={item.status} />
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-[14px] font-semibold text-slate-800">Schedules</h2>
          </CardHeader>
          <div className="divide-y divide-slate-100">
            {schedules.length === 0 ? (
              <div className="px-5 py-10 text-center text-[13px] text-slate-400">No schedules configured</div>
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
