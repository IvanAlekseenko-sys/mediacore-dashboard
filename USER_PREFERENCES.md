# MediaCore Dashboard — User Preferences

> Central place for all personal settings.

---

## Architecture

```
src/
├── contexts/
│   └── PreferencesContext.tsx    # Preferences context provider
└── app/
    └── preferences/
        └── page.tsx              # Preferences UI
```

---

## Current Settings

| Setting | Options | Default | Persistence |
|---------|---------|---------|-------------|
| Language | en, ru | browser / en | localStorage |
| Theme | light, dark, system | system | localStorage |
| Date Format | DD.MM.YYYY, YYYY-MM-DD, MM/DD/YYYY | DD.MM.YYYY | localStorage |
| Time Format | 24hour, 12hour | 24hour | localStorage |
| Density | comfortable, compact | comfortable | localStorage |
| Email Notifications | on/off | on | localStorage |
| Push Notifications | on/off | on | localStorage |

---

## How It Works

1. **PreferencesProvider** — Wraps the app, provides preferences
2. **usePreferences()** — Hook to access and update preferences
3. **localStorage** — Persists user choices
4. **Browser detection** — Auto-detects language on first visit

### Usage in Components

```tsx
import { usePreferences } from '@/contexts/PreferencesContext'

function MyComponent() {
  const { preferences, formatDate, formatTime } = usePreferences()
  return <span>{formatDate(new Date())}</span>
}
```

---

## Persistence Strategy

### Current: localStorage

- Key: `mediacore-preferences`
- Format: JSON
- Scope: Browser-only

### Future: Database-backed

When user authentication is added:
1. Create `user_preferences` table in Supabase
2. Migrate localStorage data on first login
3. Sync preferences across devices

---

## Future Settings (Reserved)

| Setting | Description | Status |
|---------|-------------|--------|
| Timezone | User's timezone | 📋 Planned |
| Accessibility | Screen reader, contrast | 📋 Planned |
| Keyboard Shortcuts | Custom shortcuts | 📋 Planned |
| Default Landing Page | Which page opens on login | 📋 Planned |
| Content Language | Default language for AI generation | 📋 Planned |
| Auto-publish | Automatically publish approved content | 📋 Planned |

---

## Theme System

| Theme | Background | Text | Sidebar |
|-------|-----------|------|---------|
| Light | #f8fafc | #0f172a | #0f172a |
| Dark | #0f172a | #f8fafc | #1e293b |
| System | follows OS | follows OS | follows OS |

---

## Implementation Notes

- Preferences are read once on mount (localStorage)
- Changes are written immediately to localStorage
- No server sync (until user auth is added)
- Theme applies via CSS variables (future enhancement)
- All preferences are optional with sensible defaults
