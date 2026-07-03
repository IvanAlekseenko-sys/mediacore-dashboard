'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoBrands } from '@/lib/demo'
import { Card, EmptyState, DemoBanner, Button } from '@/components/ui'

export default function ProjectsList() {
  const [brands, setBrands] = useState<any[]>(IS_CONFIGURED ? [] : demoBrands)
  const [loading, setLoading] = useState(IS_CONFIGURED)

  useEffect(() => {
    if (!IS_CONFIGURED) { setLoading(false); return }
    fetchJson<{ data?: any[] }>(`${API_URL}/api/brands`).then((d) => setBrands(d.data || [])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[20px] font-bold text-slate-900">Projects</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">{brands.length} project{brands.length !== 1 ? 's' : ''}</p>
        </div>
        <Button>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 4v16m8-8H4" /></svg>
          New Project
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-[13px]">Loading...</div>
      ) : brands.length === 0 ? (
        <EmptyState
          icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" /></svg>}
          title="No projects yet"
          description="Create your first project to start generating content."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {brands.map((b: any) => (
            <Link key={b.id} href={`/projects/${b.id}`} className="group">
              <Card className="p-5 hover:shadow-md hover:border-slate-300 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <span className="text-indigo-600 font-semibold text-sm">{b.name.charAt(0)}</span>
                  </div>
                  <span className={cn('text-[11px] font-medium px-2 py-0.5 rounded-full', b.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>
                    {b.active ? 'Active' : 'Paused'}
                  </span>
                </div>
                <h3 className="text-[14px] font-semibold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{b.name}</h3>
                <p className="text-[12px] text-slate-500 mb-3">{b.config?.content?.niche || 'General'}</p>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  {b.config?.publishing?.platforms?.filter((p: any) => p.enabled).map((p: any) => (
                    <span key={p.id} className="px-2 py-0.5 bg-slate-50 rounded-md capitalize">{p.id}</span>
                  ))}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
