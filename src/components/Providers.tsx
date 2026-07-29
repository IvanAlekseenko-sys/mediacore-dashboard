'use client'

import { type ReactNode } from 'react'
import { I18nProvider } from '@/contexts/I18nContext'
import { PreferencesProvider } from '@/contexts/PreferencesContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { ToastProvider } from '@/components/Toast'
import { ToastBridge } from '@/components/ToastBridge'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <I18nProvider>
        <PreferencesProvider>
          <ToastProvider>
            <ToastBridge>
              {children}
            </ToastBridge>
          </ToastProvider>
        </PreferencesProvider>
      </I18nProvider>
    </AuthProvider>
  )
}
