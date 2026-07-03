'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

import en from '@/locales/en/common.json'
import ru from '@/locales/ru/common.json'

type Locale = 'en' | 'ru'
type NestedRecord = { [key: string]: string | NestedRecord }

const translations: Record<Locale, NestedRecord> = { en, ru }

interface I18nContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string, params?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nContextType | null>(null)

function getNestedValue(obj: NestedRecord, path: string): string {
  const keys = path.split('.')
  let current: any = obj
  for (const key of keys) {
    if (current === null || current === undefined) return path
    current = current[key]
  }
  return typeof current === 'string' ? current : path
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')

  useEffect(() => {
    const saved = localStorage.getItem('mediacore-locale') as Locale | null
    if (saved && (saved === 'en' || saved === 'ru')) {
      setLocaleState(saved)
    } else {
      const browserLang = navigator.language.split('-')[0]
      if (browserLang === 'ru') setLocaleState('ru')
    }
  }, [])

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale)
    localStorage.setItem('mediacore-locale', newLocale)
    document.documentElement.lang = newLocale
  }

  const t = (key: string, params?: Record<string, string | number>): string => {
    let value = getNestedValue(translations[locale], key)
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        value = value.replace(`{${k}}`, String(v))
      }
    }
    return value
  }

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used within I18nProvider')
  return context
}
