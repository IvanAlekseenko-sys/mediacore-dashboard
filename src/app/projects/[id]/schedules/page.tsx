'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, demoSchedules } from '@/lib/demo'
import { Card, EmptyState, DemoBanner, Button } from '@/components/ui'
import { useToast } from '@/components/Toast'
import { useI18n } from '@/contexts/I18nContext'

export default function Schedules() {
  const params = useParams()
  const brandId = params.id as string
  const [schedules, setSchedules] = useState<any[]>([])
  const [brand, setBrand] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const { t } = useI18n()

  const loadData = useCallback(async () => {
    if (!IS_CONFIGURED) {
      setBrand(demoBrands.find((x) => x.id === brandId) || demoBrands[0])
      setSchedules(demoSchedules.filter((schedule) => schedule.brand_id === brandId))
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const [brandResponse, schedulesResponse] = await Promise.all([
        fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`),
        fetchJson<{ data?: any[] }>(`${API_URL}/api/schedules/brand/${brandId}`),
      ])
      setBrand(brandResponse.data)
      setSchedules(schedulesResponse.data || [])
    } catch (error) {
      toast(error instanceof Error ? error.message : t('schedules.couldNotLoad'), 'error')
    } finally {
      setLoading(false)
    }
  }, [brandId, toast])

  useEffect(() => { void loadData() }, [loadData])

  const createSchedule = async () => {
    const platform = window.prompt(t('schedules.platformPrompt'))
    if (!platform?.trim()) return
    const cronExpression = window.prompt(t('schedules.cronPrompt'), '0 9 * * *')
    if (!cronExpression?.trim()) return
    try {
      await fetchJson(`${API_URL}/api/schedules/brand/${brandId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: platform.trim(), cron_expression: cronExpression.trim(), timezone: 'UTC', active: true }),
      })
      toast(t('schedules.scheduleCreated'))
      await loadData()
    } catch (error) {
      toast(error instanceof Error ? error.message : t('schedules.couldNotCreate'), 'error')
    }
  }

  const editSchedule = async (schedule: any) => {
    const cronExpression = window.prompt(t('schedules.cronPrompt'), schedule.cron_expression)
    if (!cronExpression?.trim()) return
    try {
      await fetchJson(`${API_URL}/api/schedules/${schedule.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cron_expression: cronExpression.trim(), timezone: schedule.timezone, active: schedule.active }),
      })
      toast(t('schedules.scheduleUpdated'))
      await loadData()
    } catch (error) {
      toast(error instanceof Error ? error.message : t('schedules.couldNotUpdate'), 'error')
    }
  }

  const toggleSchedule = async (schedule: any) => {
    try {
      await fetchJson(`${API_URL}/api/schedules/${schedule.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !schedule.active }),
      })
      toast(schedule.active ? t('schedules.schedulePaused') : t('schedules.scheduleResumed'))
      await loadData()
    } catch (error) {
      toast(error instanceof Error ? error.message : t('schedules.couldNotUpdate'), 'error')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}
      <div className="flex items-center justify-between">
        <div>
          <Link href={`/projects/${brandId}`} className="text-[12px] text-slate-400 hover:text-slate-600 transition-colors">← {brand?.name || 'Project'}</Link>
          <h1 className="text-[20px] font-bold text-slate-900 mt-1">{t('schedules.title')}</h1>
        </div>
        <Button onClick={createSchedule}>{t('schedules.newSchedule')}</Button>
      </div>
      {loading ? <div className="text-center py-16 text-slate-400 text-[13px]">Loading...</div> : schedules.length === 0 ? (
        <EmptyState icon={<span>📅</span>} title={t('schedules.empty')} description={t('schedules.emptyDescription')} />
      ) : (
        <div className="space-y-3">
          {schedules.map((schedule: any) => (
            <Card key={schedule.id} className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-semibold text-slate-900 capitalize">{schedule.platform}</h3>
                    <span className={schedule.active ? 'text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium' : 'text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium'}>{schedule.active ? t('schedules.active') : t('schedules.paused')}</span>
                  </div>
                  <p className="text-[12px] text-slate-500 mt-0.5">{t('schedules.cron')}: {schedule.cron_expression} · {t('schedules.timezone')}: {schedule.timezone}</p>
                  {schedule.next_run_at && <p className="text-[11px] text-slate-400 mt-0.5">{t('schedules.nextRun')}: {new Date(schedule.next_run_at).toLocaleString()}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => editSchedule(schedule)}>{t('common.edit')}</Button>
                  <Button variant="ghost" size="sm" onClick={() => toggleSchedule(schedule)}>{schedule.active ? t('actions.pause') : t('actions.resume')}</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
