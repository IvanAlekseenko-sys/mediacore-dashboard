'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoOverview, demoContent } from '@/lib/demo'
import { StatCard, StatusBadge, Card, DemoBanner } from '@/components/ui'
import { useI18n } from '@/contexts/I18nContext'
import { usePreferences } from '@/contexts/PreferencesContext'

interface ContentItem { id: string; body: string; status: string; brand_id: string; brands?: { name: string; slug: string }; created_at: string }

export default function MissionControl() {
  const { t } = useI18n()
  const { formatDate } = usePreferences()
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

  if (loading) return <div className="flex items-center justify-center h-64"><div className="text-slate-400 text-sm">{t('common.loading')}</div></div>

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      <div className="grid grid-cols-4 gap-4">
        <StatCard label={t('overview.projects')} value={stats?.stats.projects || 0} color="blue" />
        <StatCard label={t('overview.needsReview')} value={pendingContent.length} color="yellow" />
        <StatCard label={t('overview.published')} value={stats?.stats.contentPublished || 0} color="green" />
        <StatCard label={t('overview.aiCost')} value={`$${((stats?.stats.aiCostCents || 0) / 100).toFixed(2)}`} color="slate" />
      </div>

      <div className="grid grid-cols-3 gap-5">
        <Card className="col-span-2">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-[14px] font-semibold text-slate-800">{t('overview.reviewQueue')}</h2>
            <Link href="/queue" className="text-[12px] font-medium text-indigo-600 hover:text-indigo-700">{t('common.viewAll')}</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {pendingContent.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-5 h-5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 13l4 4L19 7" /></svg>
                </div>
                <p className="text-[13px] text-slate-500">{t('overview.allCaughtUp')}</p>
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
                <span className="text-[11px] text-slate-400 flex-shrink-0">{formatDate(item.created_at)}</span>
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <div className="px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-[14px] font-semibold text-slate-800">{t('overview.recentActivity')}</h2>
          </div>
          <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
            {stats?.recentActivity?.slice(0, 6).map((item: any, i: number) => (
              <div key={i} className="px-5 py-3">
                <div className="flex items-start gap-3">
                  <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${item.status === 'published' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-slate-800">{item.brands?.name}</p>
                    <p className="text-[12px] text-slate-500 mt-0.5">{item.platform} · {formatDate(item.created_at)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h2 className="text-[14px] font-semibold text-slate-800">{t('overview.quickActions')}</h2>
        </div>
        <div className="p-5 flex gap-3">
          <Link href="/queue" className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg text-[13px] font-medium hover:bg-indigo-700 transition-colors shadow-sm">
            {t('overview.generateContent')}
          </Link>
          <Link href="/projects" className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-slate-700 border border-slate-200 rounded-lg text-[13px] font-medium hover:bg-slate-50 transition-colors">
            {t('overview.manageProjects')}
          </Link>
        </div>
      </Card>
    </div>
  )
}
