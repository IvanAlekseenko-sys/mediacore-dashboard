'use client'

import { useState, useEffect } from 'react'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoProviders } from '@/lib/demo'
import { Card, DemoBanner } from '@/components/ui'
import Link from 'next/link'
import { useI18n } from '@/contexts/I18nContext'

export default function AIProviders() {
  const { t } = useI18n()
  const [providers, setProviders] = useState<any[]>(IS_CONFIGURED ? [] : demoProviders)
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(IS_CONFIGURED)

  useEffect(() => {
    if (!IS_CONFIGURED) { setLoading(false); return }
    Promise.all([
      fetchJson<{ data?: any[] }>(`${API_URL}/api/ai/providers`),
      fetchJson<{ data?: any[] }>(`${API_URL}/api/projects`),
    ]).then(([providersRes, projectsRes]) => {
      setProviders(providersRes.data || [])
      setProjects(projectsRes.data || [])
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      <div>
        <h1 className="text-[20px] font-bold text-slate-900">{t('ai.title')}</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">{t('ai.description')}</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-[13px]">Loading...</div>
      ) : (
        <div className="space-y-3">
          {providers.map((p: any) => (
            <Card key={p.id} className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', p.available ? 'bg-emerald-50' : 'bg-slate-100')}>
                    <svg className={cn('w-5 h-5', p.available ? 'text-emerald-500' : 'text-slate-400')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold text-slate-900">{p.name}</h3>
                    <p className="text-[12px] text-slate-500">{p.available ? t('ai.connected') : t('ai.notConfigured')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {p.available ? (
                    projects.length > 0 ? (
                      <Link
                        href={`/projects/${projects[0].id}/ai-config`}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Active · Configure
                      </Link>
                    ) : (
                      <span className="flex items-center gap-1.5 text-[12px] font-medium text-emerald-600">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Active
                      </span>
                    )
                  ) : projects.length > 0 ? (
                    <Link
                      href={`/projects/${projects[0].id}/ai-config`}
                      className="px-3 py-1.5 text-[12px] font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                    >
                      Configure
                    </Link>
                  ) : (
                    <span className="px-3 py-1.5 text-[12px] font-medium text-slate-400 bg-slate-50 rounded-lg">
                      No projects
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
