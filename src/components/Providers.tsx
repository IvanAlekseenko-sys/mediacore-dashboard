'use client'

import { type ReactNode } from 'react'
import { I18nProvider } from '@/contexts/I18nContext'
import { PreferencesProvider } from '@/contexts/PreferencesContext'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <PreferencesProvider>
        {children}
      </PreferencesProvider>
    </I18nProvider>
  )
}
