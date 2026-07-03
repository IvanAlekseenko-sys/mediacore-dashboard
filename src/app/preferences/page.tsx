'use client'

import { usePreferences, type Theme, type DateFormat, type TimeFormat, type Density } from '@/contexts/PreferencesContext'
import { useI18n } from '@/contexts/I18nContext'
import { LanguageSelector } from '@/components/LanguageSelector'
import { Card } from '@/components/ui'

export default function PreferencesPage() {
  const { preferences, updatePreference } = usePreferences()
  const { t } = useI18n()

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-[20px] font-bold text-slate-900">{t('preferences.title')}</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">Customize your experience</p>
      </div>

      {/* Language */}
      <Card className="p-6 space-y-4">
        <h2 className="text-[14px] font-semibold text-slate-800">{t('preferences.language')}</h2>
        <LanguageSelector />
      </Card>

      {/* Theme */}
      <Card className="p-6 space-y-4">
        <h2 className="text-[14px] font-semibold text-slate-800">{t('preferences.theme')}</h2>
        <div className="flex gap-2">
          {(['light', 'dark', 'system'] as Theme[]).map((theme) => (
            <button
              key={theme}
              onClick={() => updatePreference('theme', theme)}
              className={cn(
                'px-4 py-2 rounded-lg text-[13px] font-medium transition-colors border',
                preferences.theme === theme
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              )}
            >
              {theme === 'light' ? '☀️ ' : theme === 'dark' ? '🌙 ' : '💻 '}
              {t(`preferences.${theme}`)}
            </button>
          ))}
        </div>
      </Card>

      {/* Date Format */}
      <Card className="p-6 space-y-4">
        <h2 className="text-[14px] font-semibold text-slate-800">{t('preferences.dateFormat')}</h2>
        <div className="flex gap-2">
          {(['DD.MM.YYYY', 'YYYY-MM-DD', 'MM/DD/YYYY'] as DateFormat[]).map((format) => (
            <button
              key={format}
              onClick={() => updatePreference('dateFormat', format)}
              className={cn(
                'px-4 py-2 rounded-lg text-[13px] font-medium transition-colors border font-mono',
                preferences.dateFormat === format
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              )}
            >
              {format}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-400">
          Preview: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })}
        </p>
      </Card>

      {/* Time Format */}
      <Card className="p-6 space-y-4">
        <h2 className="text-[14px] font-semibold text-slate-800">{t('preferences.timeFormat')}</h2>
        <div className="flex gap-2">
          {(['24hour', '12hour'] as TimeFormat[]).map((format) => (
            <button
              key={format}
              onClick={() => updatePreference('timeFormat', format)}
              className={cn(
                'px-4 py-2 rounded-lg text-[13px] font-medium transition-colors border',
                preferences.timeFormat === format
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              )}
            >
              {format === '24hour' ? '14:30' : '2:30 PM'} — {t(`preferences.${format}`)}
            </button>
          ))}
        </div>
      </Card>

      {/* Density */}
      <Card className="p-6 space-y-4">
        <h2 className="text-[14px] font-semibold text-slate-800">{t('preferences.density')}</h2>
        <div className="flex gap-2">
          {(['comfortable', 'compact'] as Density[]).map((density) => (
            <button
              key={density}
              onClick={() => updatePreference('density', density)}
              className={cn(
                'px-4 py-2 rounded-lg text-[13px] font-medium transition-colors border',
                preferences.density === density
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              )}
            >
              {t(`preferences.${density}`)}
            </button>
          ))}
        </div>
      </Card>

      {/* Notifications */}
      <Card className="p-6 space-y-4">
        <h2 className="text-[14px] font-semibold text-slate-800">{t('preferences.notifications')}</h2>
        <div className="space-y-3">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-[13px] text-slate-700">{t('preferences.emailNotifications')}</span>
            <input
              type="checkbox"
              checked={preferences.notifications.email}
              onChange={(e) => updatePreference('notifications', { ...preferences.notifications, email: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-[13px] text-slate-700">{t('preferences.pushNotifications')}</span>
            <input
              type="checkbox"
              checked={preferences.notifications.push}
              onChange={(e) => updatePreference('notifications', { ...preferences.notifications, push: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        </div>
      </Card>
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
