'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, DEMO_ACTION_MESSAGE } from '@/lib/demo'
import { useI18n } from '@/contexts/I18nContext'
import { useToast } from '@/components/Toast'
import { EmptyState, DemoBanner } from '@/components/ui'

export default function ProjectsList() {
  const { t } = useI18n()
  const { toast } = useToast()
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actionMenu, setActionMenu] = useState<string | null>(null)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      setProjects(demoBrands)
      setLoading(false)
      return
    }
    fetchJson<{ data?: any[] }>(`${API_URL}/api/projects`)
      .then((d) => setProjects(d.data || []))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false))
  }, [])

  const handleArchive = async (id: string, name: string) => {
    if (!IS_CONFIGURED) {
      setActionMenu(null)
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (!confirm(`Archive "${name}"?`)) return
    try {
      await apiRequest(`/api/projects/${id}/archive`, { method: 'POST' })
      setProjects(projects.filter((p) => p.id !== id))
      setActionMenu(null)
      toast(`"${name}" archived`)
    } catch (e) {
      console.error(e)
    }
  }

  const handleDuplicate = async (id: string) => {
    if (!IS_CONFIGURED) {
      setActionMenu(null)
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    try {
      const result = await fetchJson<{ data?: any }>(`${API_URL}/api/projects/${id}/duplicate`, { method: 'POST' })
      if (result.data) { setProjects([...projects, result.data]); toast('Project duplicated') }
      setActionMenu(null)
    } catch (e) {
      console.error(e)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!IS_CONFIGURED) {
      setActionMenu(null)
      toast(DEMO_ACTION_MESSAGE, 'info')
      return
    }
    if (!confirm(`DELETE "${name}"? This cannot be undone.`)) return
    try {
      await apiRequest(`/api/projects/${id}`, { method: 'DELETE' })
      setProjects(projects.filter((p) => p.id !== id))
      setActionMenu(null)
      toast(`"${name}" deleted`, 'error')
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}
      <div className="flex items-center justify-between">
        <div><h1 className="text-[20px] font-bold text-slate-900">{t('projects.title')}</h1><p className="text-[13px] text-slate-500 mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p></div>
        <Link href="/projects/new" className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-[13px] font-medium hover:bg-indigo-700 transition-colors">+ {t('projects.newProject')}</Link>
      </div>

      {loading ? <div className="text-center py-16 text-slate-400 text-[13px]">{t('common.loading')}</div> : projects.length === 0 ? (
        <EmptyState icon={<svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" /></svg>} title={t('projects.empty')} description={t('projects.emptyDescription')} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <div key={project.id} className="group relative">
              <Link href={`/projects/${project.id}`} className="block bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md hover:border-slate-300 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: (project.branding?.primary || '#6366f1') + '20' }}>
                    <span className="font-semibold text-sm" style={{ color: project.branding?.primary || '#6366f1' }}>{project.name?.charAt(0)}</span>
                  </div>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${project.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {project.active ? t('projects.active') : t('projects.paused')}
                  </span>
                </div>
                <h3 className="text-[14px] font-semibold text-slate-900 mb-1">{project.name}</h3>
                <p className="text-[12px] text-slate-500 mb-3 line-clamp-2">{project.description || project.config?.content?.niche || 'No description'}</p>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  {project.config?.publishing?.platforms?.filter((p: any) => p.enabled).map((p: any) => (
                    <span key={p.id} className="px-2 py-0.5 bg-slate-50 rounded-md capitalize">{p.id}</span>
                  ))}
                </div>
              </Link>
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={(e) => { e.preventDefault(); setActionMenu(actionMenu === project.id ? null : project.id) }} className="w-7 h-7 rounded-lg bg-white border flex items-center justify-center text-slate-400 hover:text-slate-600 shadow-sm">⋯</button>
                {actionMenu === project.id && (
                  <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border py-1 z-50">
                    <Link href={`/projects/${project.id}/settings`} className="block px-3 py-2 text-[13px] hover:bg-slate-50" onClick={() => setActionMenu(null)}>Settings</Link>
                    <button onClick={() => handleDuplicate(project.id)} className="w-full px-3 py-2 text-left text-[13px] hover:bg-slate-50">Duplicate</button>
                    <button onClick={() => handleArchive(project.id, project.name)} className="w-full px-3 py-2 text-left text-[13px] hover:bg-slate-50 text-amber-600">Archive</button>
                    <button onClick={() => handleDelete(project.id, project.name)} className="w-full px-3 py-2 text-left text-[13px] hover:bg-slate-50 text-red-600">Delete</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
