'use client'

import { useState, useEffect } from 'react'
import { Card, DemoBanner } from '@/components/ui'
import { IS_CONFIGURED, API_URL } from '@/lib/config'

type Theme = 'light' | 'dark' | 'system'

export default function Settings() {
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    const saved = localStorage.getItem('mediacore-theme') as Theme
    if (saved) {
      setTheme(saved)
      applyTheme(saved)
    }
  }, [])

  const applyTheme = (newTheme: Theme) => {
    setTheme(newTheme)
    localStorage.setItem('mediacore-theme', newTheme)

    const root = document.documentElement
    root.classList.remove('light', 'dark')

    if (newTheme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.add(isDark ? 'dark' : 'light')
    } else {
      root.classList.add(newTheme)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      {!IS_CONFIGURED && <DemoBanner />}

      <div>
        <h1 className="text-[20px] font-bold text-slate-900">Settings</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">Platform configuration</p>
      </div>

      <Card className="p-6 space-y-5">
        <h2 className="text-[14px] font-semibold text-slate-800">API Connection</h2>
        <div>
          <label className="block text-[12px] font-medium text-slate-600 mb-1.5">NEXT_PUBLIC_API_URL</label>
          <input
            defaultValue={API_URL || ''}
            readOnly
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[13px] bg-slate-50 text-slate-600"
          />
          <p className="text-[11px] text-slate-400 mt-1">Set this in Vercel Dashboard → Settings → Environment Variables</p>
        </div>
      </Card>

      <Card className="p-6 space-y-5">
        <h2 className="text-[14px] font-semibold text-slate-800">Appearance</h2>
        <div>
          <label className="block text-[12px] font-medium text-slate-600 mb-2">Theme</label>
          <div className="flex gap-3">
            {(['light', 'dark', 'system'] as Theme[]).map((t) => (
              <button
                key={t}
                onClick={() => applyTheme(t)}
                className={`flex-1 px-4 py-3 rounded-lg border text-[13px] font-medium transition-all ${
                  theme === t
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {t === 'light' && '☀️ Light'}
                {t === 'dark' && '🌙 Dark'}
                {t === 'system' && '💻 System'}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-5">
        <h2 className="text-[14px] font-semibold text-slate-800">Platform</h2>
        <div className="flex items-center justify-between py-2 border-b border-slate-100">
          <span className="text-[13px] text-slate-600">Framework</span>
          <span className="text-[13px] font-medium text-slate-900">Next.js 15.5.20</span>
        </div>
        <div className="flex items-center justify-between py-2 border-b border-slate-100">
          <span className="text-[13px] text-slate-600">Deployment</span>
          <span className="text-[13px] font-medium text-slate-900">Vercel</span>
        </div>
        <div className="flex items-center justify-between py-2">
          <span className="text-[13px] text-slate-600">Version</span>
          <span className="text-[13px] font-medium text-slate-900">0.5.0</span>
        </div>
      </Card>
    </div>
  )
}
