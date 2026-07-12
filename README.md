# MediaCore Dashboard

> Mission Control Center for the MediaCore media operating system.

---

## Overview

MediaCore Dashboard is the primary interface for managing AI-powered media projects. It is NOT a project-specific dashboard — it is the **Mission Control Center** for the entire Workspace.

The dashboard communicates with a Railway-hosted API backend over HTTPS.

### Domain Model

```
Workspace (root)
    └── Projects
            └── Platforms
                    └── Content
                            └── Publishing
                                    └── Analytics
```

```
Vercel (Dashboard)  ──HTTPS──▶  Railway (API)  ──▶  Supabase
                                    │
                                    ▼
                                 Railway (Worker)  ──▶  Redis
```

---

## Live Deployment

| Environment | URL |
|-------------|-----|
| **Production** | https://mediacore-standalone-dashboard.vercel.app |
| **GitHub** | https://github.com/IvanAlekseenko-sys/mediacore-dashboard |

---

## Tech Stack

- Next.js 15.5.20 (App Router)
- React 19.2.7
- Tailwind CSS v4
- TypeScript

---

## Project Structure

```
MediaCoreDashboard/
├── src/
│   ├── app/              # Pages (App Router)
│   │   ├── layout.tsx    # Root layout + sidebar
│   │   ├── page.tsx      # Mission Control home
│   │   ├── queue/        # Review Queue
│   │   ├── projects/     # Projects list + detail
│   │   │   └── [id]/     # Per-project views
│   │   ├── ai/           # AI Providers
│   │   └── settings/     # Global settings
│   ├── components/       # Reusable UI components
│   │   ├── Sidebar.tsx
│   │   ├── ui.tsx        # StatCard, StatusBadge, Card, Button
│   │   └── SetupBanner.tsx
│   └── lib/              # Utilities
│       ├── config.ts     # API URL configuration
│       ├── api.ts        # API client
│       ├── fetch.ts      # Typed fetch wrapper
│       ├── utils.ts      # Formatting helpers
│       └── demo.ts       # Demo data for preview
├── postcss.config.js
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## Pages (12 routes)

| Route | Description |
|-------|-------------|
| `/` | Mission Control — stats, review queue, activity |
| `/queue` | Global Review Queue across all projects |
| `/projects` | Projects list |
| `/projects/[id]` | Project dashboard |
| `/projects/[id]/content` | Content list |
| `/projects/[id]/content/[contentId]` | Content editor |
| `/projects/[id]/publishing` | Publishing history |
| `/projects/[id]/schedules` | Schedule manager |
| `/projects/[id]/settings` | Project settings |
| `/ai` | AI provider management |
| `/settings` | Global settings |

---

## Features

- **Mission Control** — Cross-project overview, stats, activity
- **Review Queue** — Global content review across all projects
- **Project Management** — Create, configure, manage projects
- **Content Editor** — Edit content with live preview
- **Publishing** — Track publishing history across platforms
- **AI Providers** — Manage AI provider connections
- **Internationalization** — English + Russian
- **User Preferences** — Theme, date format, language, density
- **Demo Mode** — Realistic mock data when API is not configured

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | No | Railway API URL. If not set, dashboard shows demo data. |

---

## Deployment

### Vercel (Production)

Dashboard is deployed on Vercel as a standalone project.

**GitHub repository**: https://github.com/IvanAlekseenko-sys/mediacore-dashboard

To deploy:
1. Push to `main` branch
2. Vercel auto-deploys

To connect Railway API:
1. Vercel Dashboard → Settings → Environment Variables
2. Add `NEXT_PUBLIC_API_URL` = Railway API URL
3. Click "Redeploy"

### Local Development

```bash
npm install
npm run dev
```

Opens at http://localhost:3001

---

## Demo Mode

When `NEXT_PUBLIC_API_URL` is not set, the dashboard shows demo data with 3 sample projects:
- Daily Globe Facts (geography)
- Top Books (literature)
- Animal World (zoology)

This allows UX review without a backend.

---

## Architecture Decisions

1. **Standalone deployment** — Dashboard is independent from the monorepo to avoid `node_modules` conflicts on Vercel
2. **Tailwind v4** — Uses `@import "tailwindcss"` syntax, not v3 `@tailwind` directives
3. **Demo mode** — Shows realistic mock data when API is not configured
4. **No monorepo dependency** — Dashboard has zero workspace package imports

---

## Known Limitations

1. No authentication on API routes (add before public exposure)
2. Dashboard has no real-time updates (add WebSocket for live data)
3. Content editor preview is static (no live rendering)


## Reliability updates (July 2026)

The dashboard now normalizes failed API responses through `fetchJson` and surfaces action failures through UI notifications in the updated flows.

- Review Queue uses the API's dedicated reject endpoint and requires a rejection reason.
- Regenerate now regenerates the selected content item instead of creating unrelated content for the project.
- Review Queue content requests run concurrently across projects.
- Schedule controls can create, edit, pause, and resume schedules.
- Demo publishing and schedule data are scoped to the selected project.
- The project action menu remains available on touch devices.

See `docs/MIMOCODE_HANDOFF.md` for implementation details, API assumptions, and recommended next work.
