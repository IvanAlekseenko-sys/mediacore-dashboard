'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

export type Theme = 'light' | 'dark' | 'system'
export type DateFormat = 'DD.MM.YYYY' | 'YYYY-MM-DD' | 'MM/DD/YYYY'
export type TimeFormat = '24hour' | '12hour'
export type Density = 'comfortable' | 'compact'

interface UserPreferences {
  theme: Theme
  dateFormat: DateFormat
  timeFormat: TimeFormat
  density: Density
  notifications: {
    email: boolean
    push: boolean
  }
}

const defaultPreferences: UserPreferences = {
  theme: 'dark',
  dateFormat: 'DD.MM.YYYY',
  timeFormat: '24hour',
  density: 'comfortable',
  notifications: {
    email: true,
    push: true,
  },
}

interface PreferencesContextType {
  preferences: UserPreferences
  hydrated: boolean
  updatePreference: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void
  formatDate: (date: Date | string) => string
  formatTime: (date: Date | string) => string
}

const PreferencesContext = createContext<PreferencesContextType | null>(null)

const STORAGE_KEY = 'mediacore-preferences'
const LEGACY_THEME_KEY = 'mediacore-theme'

export function applyThemePreference(theme: Theme) {
  if (typeof window === 'undefined') return
  const root = document.documentElement
  const resolved =
    theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : theme

  root.classList.remove('light', 'dark')
  root.classList.add(resolved)
  root.style.colorScheme = resolved
}

export function applyDensityPreference(density: Density) {
  if (typeof window === 'undefined') return
  const valid: Density = density === 'compact' || density === 'comfortable' ? density : 'comfortable'
  document.documentElement.dataset.density = valid
}

function loadPreferences(): UserPreferences {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      const validTheme: Theme =
        parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system'
          ? parsed.theme
          : defaultPreferences.theme
      const validDensity: Density =
        parsed.density === 'compact' || parsed.density === 'comfortable'
          ? parsed.density
          : defaultPreferences.density
      return { ...defaultPreferences, ...parsed, theme: validTheme, density: validDensity }
    }
    const legacyTheme = localStorage.getItem(LEGACY_THEME_KEY)
    if (legacyTheme === 'light' || legacyTheme === 'dark' || legacyTheme === 'system') {
      return { ...defaultPreferences, theme: legacyTheme }
    }
  } catch {}
  return defaultPreferences
}

function savePreferences(prefs: UserPreferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
    localStorage.setItem(LEGACY_THEME_KEY, prefs.theme)
  } catch {}
}

function formatDateByPattern(date: Date, pattern: DateFormat): string {
  const d = date.getDate().toString().padStart(2, '0')
  const m = (date.getMonth() + 1).toString().padStart(2, '0')
  const y = date.getFullYear().toString()
  switch (pattern) {
    case 'DD.MM.YYYY': return `${d}.${m}.${y}`
    case 'YYYY-MM-DD': return `${y}-${m}-${d}`
    case 'MM/DD/YYYY': return `${m}/${d}/${y}`
    default: return `${d}.${m}.${y}`
  }
}

function formatTimeByPattern(date: Date, pattern: TimeFormat): string {
  const h = date.getHours()
  const m = date.getMinutes().toString().padStart(2, '0')
  if (pattern === '24hour') return `${h.toString().padStart(2, '0')}:${m}`
  const period = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 || 12
  return `${h12}:${m} ${period}`
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const loaded = loadPreferences()
    setPreferences(loaded)
    applyThemePreference(loaded.theme)
    applyDensityPreference(loaded.density)
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (preferences.theme !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const listener = () => applyThemePreference('system')
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }, [preferences.theme])

  const updatePreference = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    setPreferences((prev) => {
      const updated = { ...prev, [key]: value }
      savePreferences(updated)
      if (key === 'theme') {
        applyThemePreference(value as Theme)
      } else if (key === 'density') {
        applyDensityPreference(value as Density)
      }
      return updated
    })
  }

  const formatDate = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date
    return formatDateByPattern(d, preferences.dateFormat)
  }

  const formatTime = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date
    return formatTimeByPattern(d, preferences.timeFormat)
  }

  return (
    <PreferencesContext.Provider value={{ preferences, hydrated, updatePreference, formatDate, formatTime }}>
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used within PreferencesProvider')
  return context
}
