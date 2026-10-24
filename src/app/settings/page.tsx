'use client'

import { useState } from 'react'
import { Card, DemoBanner } from '@/components/ui'
import { IS_CONFIGURED, API_URL } from '@/lib/config'
import { usePreferences, type Theme, type DateFormat, type TimeFormat, type Density } from '@/contexts/PreferencesContext'
import { useI18n } from '@/contexts/I18nContext'
import { LanguageSelector } from '@/components/LanguageSelector'

export default function Settings() {
  const { preferences, hydrated, updatePreference } = usePreferences()
  const { t } = useI18n()
  const [showAdvanced, setShowAdvanced] = useState(false)

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      {!IS_CONFIGURED && <DemoBanner />}

      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-[var(--text-primary)]">{t('settings.title')}</h1>
        <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">{t('settings.subtitle')}</p>
      </div>

      {/* General */}
      <Card className="p-6 space-y-4">
        <div>
          <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">{t('settings.general')}</h2>
          <p className="text-[12px] text-[var(--text-muted)] mt-0.5">{t('settings.generalDesc')}</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">{t('settings.language')}</label>
            <LanguageSelector />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">{t('settings.theme')}</label>
            <div className="flex gap-2" role="group" aria-label={t('settings.theme')}>
              {(['light', 'dark', 'system'] as Theme[]).map((theme) => {
                const active = hydrated && preferences.theme === theme
                return (
                  <button
                    key={theme}
                    type="button"
                    aria-pressed={hydrated ? active : undefined}
                    onClick={() => updatePreference('theme', theme)}
                    className={`flex-1 px-4 py-2.5 rounded-lg text-[13px] font-medium transition-all border ${
                      active
                        ? 'border-[var(--accent-cyan-border)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] shadow-[var(--glow-cyan)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {theme === 'light' && t('settings.themeLight')}
                    {theme === 'dark' && t('settings.themeDark')}
                    {theme === 'system' && t('settings.themeSystem')}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">{t('settings.density')}</label>
            <div className="flex gap-2" role="group" aria-label={t('settings.density')}>
              {(['comfortable', 'compact'] as Density[]).map((density) => {
                const active = hydrated && preferences.density === density
                return (
                  <button
                    key={density}
                    type="button"
                    aria-pressed={hydrated ? active : undefined}
                    onClick={() => updatePreference('density', density)}
                    className={`flex-1 px-4 py-2.5 rounded-lg text-[13px] font-medium transition-all border ${
                      active
                        ? 'border-[var(--accent-cyan-border)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] shadow-[var(--glow-cyan)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {density === 'comfortable' ? t('settings.densityComfortable') : t('settings.densityCompact')}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">{t('settings.dateFormat')}</label>
              <select
                value={preferences.dateFormat}
                onChange={(e) => updatePreference('dateFormat', e.target.value as DateFormat)}
                className="w-full px-3 py-2 bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-lg text-[13px] outline-none focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--ring-focus)] transition-colors"
              >
                <option value="DD.MM.YYYY">DD.MM.YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">{t('settings.timeFormat')}</label>
              <select
                value={preferences.timeFormat}
                onChange={(e) => updatePreference('timeFormat', e.target.value as TimeFormat)}
                className="w-full px-3 py-2 bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-lg text-[13px] outline-none focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--ring-focus)] transition-colors"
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
          <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">{t('settings.notifications')}</h2>
          <p className="text-[12px] text-[var(--text-muted)] mt-0.5">{t('settings.notificationsDesc')}</p>
        </div>
        <div className="space-y-3">
          <label className="flex items-center justify-between cursor-pointer py-2 border-b border-[var(--border-subtle)]">
            <div>
              <span className="text-[13px] text-[var(--text-primary)] font-medium">{t('settings.emailNotifications')}</span>
              <p className="text-[12px] text-[var(--text-muted)]">{t('settings.emailNotificationsDesc')}</p>
            </div>
            <input
              type="checkbox"
              checked={preferences.notifications.email}
              onChange={(e) => updatePreference('notifications', { ...preferences.notifications, email: e.target.checked })}
              className="w-4 h-4 rounded border-[var(--border-default)] accent-[var(--accent-cyan)]"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer py-2">
            <div>
              <span className="text-[13px] text-[var(--text-primary)] font-medium">{t('settings.pushNotifications')}</span>
              <p className="text-[12px] text-[var(--text-muted)]">{t('settings.pushNotificationsDesc')}</p>
            </div>
            <input
              type="checkbox"
              checked={preferences.notifications.push}
              onChange={(e) => updatePreference('notifications', { ...preferences.notifications, push: e.target.checked })}
              className="w-4 h-4 rounded border-[var(--border-default)] accent-[var(--accent-cyan)]"
            />
          </label>
        </div>
      </Card>

      {/* Advanced (collapsed by default) */}
      <Card className="p-6 space-y-4">
        <button
          type="button"
          aria-expanded={showAdvanced}
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full flex items-center justify-between"
        >
          <div className="text-left">
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">{t('settings.advanced')}</h2>
            <p className="text-[12px] text-[var(--text-muted)] mt-0.5">{t('settings.advancedDesc')}</p>
          </div>
          <svg className={`w-5 h-5 text-[var(--text-muted)] transition-transform ${showAdvanced ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showAdvanced && (
          <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">{t('settings.apiConnection')}</label>
              <input
                defaultValue={API_URL || ''}
                readOnly
                placeholder="Not configured (Demo Mode)"
                className="w-full px-3 py-2 border border-[var(--border-default)] rounded-lg text-[13px] font-mono bg-[var(--bg-surface-2)] text-[var(--text-secondary)]"
              />
              <p className="text-[12px] text-[var(--text-muted)] mt-1">{t('settings.apiUrlHint')}</p>
            </div>

            <div className="space-y-0">
              <div className="flex items-center justify-between py-2.5 border-b border-[var(--border-subtle)]">
                <span className="text-[13px] text-[var(--text-secondary)]">{t('settings.version')}</span>
                <span className="text-[13px] font-mono font-medium text-[var(--text-primary)]">0.5.0</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[13px] text-[var(--text-secondary)]">{t('settings.environment')}</span>
                <span className={`text-[13px] font-medium ${IS_CONFIGURED ? 'text-[var(--status-success)]' : 'text-[var(--status-warning)]'}`}>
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
