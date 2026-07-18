export type Locale = 'en' | 'ru'

import enCommon from '@/locales/en/common.json'
import ruCommon from '@/locales/ru/common.json'

const translations: Record<Locale, Record<string, any>> = {
  en: enCommon,
  ru: ruCommon,
}

let currentLocale: Locale = 'en'

export function setLocale(locale: Locale) {
  currentLocale = locale
  if (typeof window !== 'undefined') {
    localStorage.setItem('mediacore-locale', locale)
  }
}

export function getLocale(): Locale {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('mediacore-locale') as Locale
    if (saved && (saved === 'en' || saved === 'ru')) {
      currentLocale = saved
    }
  }
  return currentLocale
}

/**
 * Get nested value from object by dot notation path
 */
function getNestedValue(obj: any, path: string): string | undefined {
  const keys = path.split('.')
  let current = obj

  for (const key of keys) {
    if (current === null || current === undefined) {
      return undefined
    }
    current = current[key]
  }

  return typeof current === 'string' ? current : undefined
}

/**
 * Translate a key with optional interpolation
 * @param key - Dot notation key (e.g., 'content.title', 'ai.tokens')
 * @param params - Interpolation params (e.g., { count: 5, name: 'test' })
 * @returns Translated string
 */
export function t(key: string, params?: Record<string, string | number>): string {
  const locale = getLocale()
  let value = getNestedValue(translations[locale], key) || getNestedValue(translations.en, key) || key

  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      value = value.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue))
    }
  }

  return value
}

export function getLocaleLabel(locale: Locale): string {
  return locale === 'en' ? 'English' : 'Русский'
}
