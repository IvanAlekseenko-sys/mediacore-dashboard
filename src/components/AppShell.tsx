'use client'

import { type ReactNode } from 'react'
import { Sidebar } from '@/components/Sidebar'
import { LanguageSelector } from '@/components/LanguageSelector'
import { useI18n } from '@/contexts/I18nContext'

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n()

  return (
    <>
      <Sidebar />
      <div className="ml-60">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-30">
          <h1 className="text-[15px] font-semibold text-slate-800">{t('overview.title')}</h1>
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <span className="text-[12px] text-slate-400">v0.2.0</span>
          </div>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </>
  )
}
