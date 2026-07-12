'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, demoPublishes } from '@/lib/demo'
import { StatusBadge, Card, EmptyState, DemoBanner } from '@/components/ui'
import { formatRelative } from '@/lib/utils'
import { useI18n } from '@/contexts/I18nContext'

export default function PublishingHistory() {
  const { t } = useI18n()
  const params = useParams()
  const brandId = params.id as string
  const [publishes, setPublishes] = useState<any[]>([])
  const [brand, setBrand] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      setBrand(demoBrands.find((x) => x.id === brandId) || demoBrands[0])
      setPublishes(demoPublishes.filter((publish) => publish.brand_id === brandId))
      setLoading(false)
      return
    }
    const f = async () => {
      try {
        const [b, p] = await Promise.all([
          fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`),
          fetchJson<{ data?: any[] }>(`${API_URL}/api/publishes/brand/${brandId}`),
        ])
        setBrand(b.data); setPublishes(p.data || [])
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }
    f()
  }, [brandId])

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      <div>
        <Link href={`/projects/${brandId}`} className="text-[12px] text-slate-400 hover:text-slate-600 transition-colors">{t('publishing.backToProject', { name: brand?.name || t('projects.title') })}</Link>
        <h1 className="text-[20px] font-bold text-slate-900 mt-1">{t('publishing.title')}</h1>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-[13px]">Loading...</div>
      ) : publishes.length === 0 ? (
        <EmptyState
          icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876l.01.12a59.768 59.768 0 0117.943-8.464M12 12v.01" /></svg>}
          title={t('publishing.empty')}
          description={t('publishing.emptyDescription')}
        />
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t('publishing.platform')}</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t('publishing.status')}</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t('publishing.published')}</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t('publishing.link')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {publishes.map((p: any) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-800 capitalize">
                      <span className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center text-[10px] font-semibold text-slate-600">{p.platform.charAt(0).toUpperCase()}</span>
                      {p.platform}
                    </span>
                  </td>
                  <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-500">{p.published_at ? formatRelative(p.published_at) : '—'}</td>
                  <td className="px-5 py-3.5">
                    {p.platform_url ? (
                      <a href={p.platform_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[12px] font-medium text-indigo-600 hover:text-indigo-700">
                        View
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg>
                      </a>
                    ) : (
                      <span className="text-[12px] text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
