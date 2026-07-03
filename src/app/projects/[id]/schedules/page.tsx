'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, demoSchedules } from '@/lib/demo'
import { Card, EmptyState, DemoBanner, Button } from '@/components/ui'

export default function Schedules() {
  const params = useParams()
  const brandId = params.id as string
  const [schedules, setSchedules] = useState<any[]>([])
  const [brand, setBrand] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      setBrand(demoBrands.find((x) => x.id === brandId) || demoBrands[0])
      setSchedules(demoSchedules)
      setLoading(false)
      return
    }
    const f = async () => {
      try {
        const [b, s] = await Promise.all([
          fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`),
          fetchJson<{ data?: any[] }>(`${API_URL}/api/schedules/brand/${brandId}`),
        ])
        setBrand(b.data); setSchedules(s.data || [])
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }
    f()
  }, [brandId])

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      <div className="flex items-center justify-between">
        <div>
          <Link href={`/projects/${brandId}`} className="text-[12px] text-slate-400 hover:text-slate-600 transition-colors">← {brand?.name || 'Project'}</Link>
          <h1 className="text-[20px] font-bold text-slate-900 mt-1">Schedules</h1>
        </div>
        <Button>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 4v16m8-8H4" /></svg>
          New Schedule
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-[13px]">Loading...</div>
      ) : schedules.length === 0 ? (
        <EmptyState
          icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>}
          title="No schedules yet"
          description="Create a schedule to automate content generation."
        />
      ) : (
        <div className="space-y-3">
          {schedules.map((s: any) => (
            <Card key={s.id} className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-[14px] font-semibold text-slate-900 capitalize">{s.platform}</h3>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">Active</span>
                    </div>
                    <p className="text-[12px] text-slate-500 mt-0.5">Cron: {s.cron_expression} · Timezone: {s.timezone}</p>
                    {s.next_run_at && <p className="text-[11px] text-slate-400 mt-0.5">Next run: {new Date(s.next_run_at).toLocaleString()}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm">Edit</Button>
                  <Button variant="ghost" size="sm">Pause</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
