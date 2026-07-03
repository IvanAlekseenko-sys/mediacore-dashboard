# MediaCore Dashboard — Internationalization

> Multi-language support for the Dashboard UI.

---

## Architecture

```
src/
├── locales/
│   ├── en/
│   │   └── common.json        # English translations
│   └── ru/
│       └── common.json        # Russian translations
├── contexts/
│   └── I18nContext.tsx        # i18n context provider
└── components/
    └── LanguageSelector.tsx   # Language switcher UI
```

---

## How It Works

1. **Translation files** — JSON files with nested keys
2. **I18nProvider** — Wraps the app, provides `t()` function
3. **useI18n()** — Hook to access translations in components
4. **LanguageSelector** — UI component for switching languages

### Usage in Components

```tsx
import { useI18n } from '@/contexts/I18nContext'

function MyComponent() {
  const { t } = useI18n()
  return <h1>{t('overview.title')}</h1>
}
```

### Translation Keys

Keys use dot notation: `section.key`

```json
{
  "overview": {
    "title": "Mission Control",
    "projects": "Projects"
  }
}
```

Usage: `t('overview.title')` → "Mission Control"

### Parameters

```json
{
  "queue": {
    "itemsCount": "{count} items"
  }
}
```

Usage: `t('queue.itemsCount', { count: 5 })` → "5 items"

---

## Language Priority

1. User Preference (localStorage)
2. Browser Language
3. English (default)

---

## Supported Languages

| Code | Language | Status |
|------|----------|--------|
| `en` | English | ✅ Complete |
| `ru` | Русский | ✅ Complete |

---

## Adding a New Language

### 1. Create translation file

```bash
src/locales/
└── de/
    └── common.json
```

### 2. Copy English as base

```bash
cp src/locales/en/common.json src/locales/de/common.json
```

### 3. Translate all values

Keep keys identical. Only translate values.

### 4. Register in I18nContext

```typescript
// src/contexts/I18nContext.tsx
import de from '@/locales/de/common.json'

type Locale = 'en' | 'ru' | 'de'

const translations: Record<Locale, NestedRecord> = { en, ru, de }
```

### 5. Add to LanguageSelector

```typescript
// src/components/LanguageSelector.tsx
const languages = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
]
```

---

## Conventions

1. **Keys are English** — Even in Russian files, keys remain in English
2. **No hardcoded strings** — All UI text uses `t()` function
3. **No content translation** — Only UI is translated, not AI-generated content
4. **Consistent structure** — All language files have identical key structure
5. **Fallback to English** — If a key is missing in a language, English is used

---

## What Gets Translated

- Navigation labels
- Page titles
- Button text
- Status labels
- Form labels
- Error messages
- Empty states

## What Does NOT Get Translated

- Project names
- Content body text
- AI-generated content
- Platform names (Instagram, TikTok)
- Technical identifiers
