'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { t } from '@/lib/i18n'

interface Prompt {
  id: string
  name: string
  system_prompt: string
  version: number
  is_active: boolean
  created_at: string
}

const PROFILE_LABELS: Record<string, string> = {
  general: 'General Content Creator',
  geography: 'Geography Expert',
  history: 'History Expert',
  science: 'Science Communicator',
  wildlife: 'Wildlife Expert',
  travel: 'Travel Expert',
}

const PROFILE_DESCRIPTIONS: Record<string, string> = {
  general: 'Balanced educational content for any topic',
  geography: 'Geographic facts with measurements, locations, and data',
  history: 'Well-documented historical facts with dates and figures',
  science: 'Peer-reviewed scientific facts with research findings',
  wildlife: 'Wildlife facts with species names and behavioral details',
  travel: 'Travel destination highlights with cultural insights',
}

export default function PromptCenter() {
  const params = useParams()
  const brandId = params.id as string
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [loading, setLoading] = useState(true)
  const [detectedProfile, setDetectedProfile] = useState<string>('general')

  useEffect(() => { loadPrompts() }, [brandId])

  const loadPrompts = async () => {
    try {
      const result = await fetchJson<{ data?: Prompt[] }>(`${API_URL}/api/prompts/brand/${brandId}`)
      setPrompts(result.data || [])

      // Detect profile from brand niche
      const brand = await fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`)
      const niche = brand.data?.config?.content?.niche || ''
      if (/geography|travel|country|city/i.test(niche)) setDetectedProfile('geography')
      else if (/history|ancient|medieval/i.test(niche)) setDetectedProfile('history')
      else if (/science|biology|chemistry/i.test(niche)) setDetectedProfile('science')
      else if (/animal|wildlife|bird|mammal/i.test(niche)) setDetectedProfile('wildlife')
      else if (/travel|destination/i.test(niche)) setDetectedProfile('travel')
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">{t('common.loading')}</div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/projects/${brandId}`} className="text-gray-500 hover:text-gray-700">← {t('common.back')}</Link>
          <h1 className="text-xl font-semibold">{t('prompts.title')}</h1>
        </div>
      </div>

      {/* Active Generation Profile */}
      <div className="bg-white rounded-xl border p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">Active Generation Profile</h2>
          <span className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full">Auto-detected</span>
        </div>
        <div>
          <div className="text-base font-bold text-slate-900">{PROFILE_LABELS[detectedProfile] || PROFILE_LABELS.general}</div>
          <div className="text-sm text-slate-500 mt-0.5">{PROFILE_DESCRIPTIONS[detectedProfile] || PROFILE_DESCRIPTIONS.general}</div>
        </div>
        <div className="text-xs text-slate-400">
          Generation uses PromptBuilder domain profiles. Content is automatically optimized for your project's niche.
        </div>
      </div>

      {/* Prompt Templates (legacy — configuration only) */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-800">Prompt Templates</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {prompts.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-medium">{p.name}</div>
                <div className="text-sm text-gray-500">{t('prompts.version', { version: p.version })}</div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {p.is_active ? t('prompts.active') : t('prompts.inactive')}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Prompt templates provide metadata for generation tracking.
              Generation content is determined by the active domain profile and project configuration.
            </div>
          </div>
        ))}
        {prompts.length === 0 && (
          <div className="col-span-full text-center text-gray-500 py-12 text-sm">
            No prompt templates. Generation uses the auto-detected domain profile.
          </div>
        )}
      </div>
    </div>
  )
}
