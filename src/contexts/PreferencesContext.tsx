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
  theme: 'system',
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
  updatePreference: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void
  formatDate: (date: Date | string) => string
  formatTime: (date: Date | string) => string
}

const PreferencesContext = createContext<PreferencesContextType | null>(null)

const STORAGE_KEY = 'mediacore-preferences'

function loadPreferences(): UserPreferences {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return { ...defaultPreferences, ...JSON.parse(saved) }
  } catch {}
  return defaultPreferences
}

function savePreferences(prefs: UserPreferences) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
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

  useEffect(() => {
    setPreferences(loadPreferences())
  }, [])

  const updatePreference = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    const updated = { ...preferences, [key]: value }
    setPreferences(updated)
    savePreferences(updated)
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
    <PreferencesContext.Provider value={{ preferences, updatePreference, formatDate, formatTime }}>
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used within PreferencesProvider')
  return context
}
