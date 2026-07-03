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
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-30">
          <h1 className="text-[15px] font-semibold text-slate-800">{t('overview.title')}</h1>
          <div className="flex items-center gap-4">
            <LanguageSelector />
            <div className="h-5 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-[11px] font-medium">A</div>
              <span className="text-[13px] text-slate-600">Admin</span>
            </div>
          </div>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </>
  )
}
