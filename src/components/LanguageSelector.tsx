'use client'

import { useI18n } from '@/contexts/I18nContext'

const languages = [
  { code: 'en' as const, label: 'English', flag: '🇺🇸' },
  { code: 'ru' as const, label: 'Русский', flag: '🇷🇺' },
]

export function LanguageSelector() {
  const { locale, setLocale } = useI18n()

  return (
    <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => setLocale(lang.code)}
          className={cn(
            'px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors',
            locale === lang.code
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          )}
        >
          {lang.flag} {lang.label}
        </button>
      ))}
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
