'use client'

import { type ReactNode } from 'react'
import { I18nProvider } from '@/contexts/I18nContext'
import { PreferencesProvider } from '@/contexts/PreferencesContext'
import { ToastProvider } from '@/components/Toast'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <PreferencesProvider>
        <ToastProvider>
          {children}
        </ToastProvider>
      </PreferencesProvider>
    </I18nProvider>
  )
}
