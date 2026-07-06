'use client'

import { useState } from 'react'
import { Card, DemoBanner } from '@/components/ui'
import { IS_CONFIGURED, API_URL } from '@/lib/config'
import { usePreferences, type Theme, type DateFormat, type TimeFormat, type Density } from '@/contexts/PreferencesContext'
import { useI18n } from '@/contexts/I18nContext'
import { LanguageSelector } from '@/components/LanguageSelector'

export default function Settings() {
  const { preferences, updatePreference } = usePreferences()
  const { t } = useI18n()
  const [showAdvanced, setShowAdvanced] = useState(false)

  const applyTheme = (newTheme: Theme) => {
    updatePreference('theme', newTheme)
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
        <h1 className="text-[20px] font-bold text-slate-900">{t('settings.title')}</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">{t('settings.subtitle')}</p>
      </div>

      {/* General */}
      <Card className="p-6 space-y-4">
        <div>
          <h2 className="text-[14px] font-semibold text-slate-800">{t('settings.general')}</h2>
          <p className="text-[11px] text-slate-400 mt-0.5">{t('settings.generalDesc')}</p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('settings.language')}</label>
            <LanguageSelector />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('settings.theme')}</label>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as Theme[]).map((theme) => (
                <button
                  key={theme}
                  onClick={() => applyTheme(theme)}
                  className={`flex-1 px-4 py-2.5 rounded-lg text-[13px] font-medium transition-all border ${
                    preferences.theme === theme
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {theme === 'light' && t('settings.themeLight')}
                  {theme === 'dark' && t('settings.themeDark')}
                  {theme === 'system' && t('settings.themeSystem')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('settings.density')}</label>
            <div className="flex gap-2">
              {(['comfortable', 'compact'] as Density[]).map((density) => (
                <button
                  key={density}
                  onClick={() => updatePreference('density', density)}
                  className={`flex-1 px-4 py-2.5 rounded-lg text-[13px] font-medium transition-all border ${
                    preferences.density === density
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {density === 'comfortable' ? t('settings.densityComfortable') : t('settings.densityCompact')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('settings.dateFormat')}</label>
              <select
                value={preferences.dateFormat}
                onChange={(e) => updatePreference('dateFormat', e.target.value as DateFormat)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="DD.MM.YYYY">DD.MM.YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('settings.timeFormat')}</label>
              <select
                value={preferences.timeFormat}
                onChange={(e) => updatePreference('timeFormat', e.target.value as TimeFormat)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="24hour">{t('settings.timeFormat24')} (14:30)</option>
                <option value="12hour">{t('settings.timeFormat12')} (2:30 PM)</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Notifications */}
      <Card className="p-6 space-y-4">
        <div>
          <h2 className="text-[14px] font-semibold text-slate-800">{t('settings.notifications')}</h2>
          <p className="text-[11px] text-slate-400 mt-0.5">{t('settings.notificationsDesc')}</p>
        </div>
        <div className="space-y-3">
          <label className="flex items-center justify-between cursor-pointer py-2 border-b border-slate-100">
            <div>
              <span className="text-[13px] text-slate-700 font-medium">{t('settings.emailNotifications')}</span>
              <p className="text-[11px] text-slate-400">{t('settings.emailNotificationsDesc')}</p>
            </div>
            <input
              type="checkbox"
              checked={preferences.notifications.email}
              onChange={(e) => updatePreference('notifications', { ...preferences.notifications, email: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer py-2">
            <div>
              <span className="text-[13px] text-slate-700 font-medium">{t('settings.pushNotifications')}</span>
              <p className="text-[11px] text-slate-400">{t('settings.pushNotificationsDesc')}</p>
            </div>
            <input
              type="checkbox"
              checked={preferences.notifications.push}
              onChange={(e) => updatePreference('notifications', { ...preferences.notifications, push: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        </div>
      </Card>

      {/* Advanced (collapsed by default) */}
      <Card className="p-6 space-y-4">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full flex items-center justify-between"
        >
          <div className="text-left">
            <h2 className="text-[14px] font-semibold text-slate-800">{t('settings.advanced')}</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">{t('settings.advancedDesc')}</p>
          </div>
          <svg className={`w-5 h-5 text-slate-400 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showAdvanced && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-[12px] font-medium text-slate-600 mb-1.5">{t('settings.apiConnection')}</label>
              <input
                defaultValue={API_URL || ''}
                readOnly
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[13px] bg-slate-50 text-slate-600"
              />
              <p className="text-[11px] text-slate-400 mt-1">{t('settings.apiUrlHint')}</p>
            </div>

            <div className="space-y-0">
              <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                <span className="text-[13px] text-slate-600">{t('settings.version')}</span>
                <span className="text-[13px] font-medium text-slate-900">0.5.0</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[13px] text-slate-600">{t('settings.environment')}</span>
                <span className={`text-[13px] font-medium ${IS_CONFIGURED ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {IS_CONFIGURED ? t('settings.environmentProduction') : t('settings.environmentDemo')}
                </span>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
