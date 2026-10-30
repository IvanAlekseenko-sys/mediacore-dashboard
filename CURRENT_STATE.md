# MediaCore Dashboard — Current State

> Last updated: 2026-10-30
>
> Frontend Baseline Commit: `5fbbd7c610c5f7559bac287181c1177416050f30`
>
> Backend Baseline Commit: `cd24b47db85964573173a490e45c26db3b46eda7`

---

## Status: Stage A & Stage B Complete; Stage C Proposed

- **Stage A (Design System Foundation):** Complete. Implemented semantic design tokens, Tailwind v4 integration, dark/light/system theme provider, and accessible UI components.
- **Stage B (Core Platform Surfaces):** Complete (WP-B1 through WP-B4).
  - **WP-B1 (`35e0300b93091561162224c87b85f836a6f60f01`):** Demo mode resilience, relative URL request guards (`/api/...`), `NotificationBadge`, `DemoBanner`, `ErrorState`.
  - **WP-B2 (`63e95265ff3da8d8d950cc15c7d3b06a80ae7e7a`):** Mission Control (`/`), Global Settings (`/settings`), Login (`/login`) design system migration, elimination of duplicate DOM theme manipulation.
  - **WP-B3 (`606ad25d4c541952205109fbe45fb860992498c1`):** Projects Core Flow (`/projects`, `/projects/new`, `/projects/[id]`, `/projects/[id]/settings`), `ConfirmDialog` integration, schedule count separation, truthful action responses.
  - **WP-B4 (`5fbbd7c610c5f7559bac287181c1177416050f30`):** Review Queue (`/queue`) with concurrent loading and query filtering (`?status=failed`); Template Center (`/templates`) with Tailwind v4 fixes and `/api/templates/v2` alignment.
- **Next Phase:** **Stage C — Deep Project Content Workflows & Studio** (`/projects/[id]/content`, `/projects/[id]/content/new`, `/projects/[id]/content/[contentId]`) — **Proposed / Pending Implementation Approval**.

---

## Deployment & Environments

| Service | Platform | Status | URL / Target |
|---------|----------|--------|--------------|
| Dashboard | Vercel | ✅ Production | `https://mediacore-dashboard-eb1o-eight.vercel.app` (Project `mediacore-dashboard-eb1o`) |
| API | Railway | ✅ Production | `https://api-production-b1f22.up.railway.app` (aligned to `e50948d` / `cd24b47d`) |
| Worker | Railway | ✅ Production | In-process queue + scheduler (aligned to `e50948d` / `cd24b47d`) |
| Database | Supabase | ✅ Production | External Supabase project (`vgdjqyyvffpfqeogdoqm.supabase.co`) |

---

## Route Status Summary

| Route | Scope / Stage | Status | Primary Features & Safeguards |
|-------|---------------|--------|-------------------------------|
| `/` (Mission Control) | Stage B | Stage B Accepted — Production Integration Coverage Partial | Metric cards, active projects, quick actions, demo safeguards |
| `/login` | Stage B | Stage B Accepted — Production Integration Coverage Partial | Supabase auth integration, semantic styling, clean error display |
| `/settings` | Stage B | Stage B Accepted — Production Integration Coverage Partial | Theme toggle, user preferences, truthful saving |
| `/projects` | Stage B | Stage B Accepted — Production Integration Coverage Partial | Project grid, demo badges, archive/delete dialogs |
| `/projects/new` | Stage B | Stage B Accepted — Production Integration Coverage Partial | Brand creation wizard, validation, truthful feedback |
| `/projects/[id]` | Stage B | Stage B Accepted — Production Integration Coverage Partial | Project overview, metrics, quick links, deletion guard |
| `/projects/[id]/settings` | Stage B | Stage B Accepted — Production Integration Coverage Partial | Brand configuration, safety confirmations |
| `/queue` | Stage B | Stage B Accepted — Production Integration Coverage Partial | Multi-brand concurrent load, `?status=failed` filter, accessible modal |
| `/templates` | Stage B | Stage B Accepted — Production Integration Coverage Partial | Template gallery, `/api/templates/v2` support, confirm dialogs |
| `/projects/[id]/content` | Stage C | Proposed / Pending Implementation Approval | Content list, status filters, sorting, bulk actions |
| `/projects/[id]/content/new` | Stage C | Proposed / Pending Implementation Approval | Content generation wizard, prompt preview, polling |
| `/projects/[id]/content/[contentId]` | Stage C | Proposed / Pending Implementation Approval | Carousel Studio, 4:5 preview canvas, telemetry inspector |
| `/projects/[id]/prompts` | Stage D | ⏳ Deferred | Prompt Center & templates |
| `/projects/[id]/ai-config` | Stage D | ⏳ Deferred | Model and provider configuration |
| `/projects/[id]/assets` | Stage D | ⏳ Deferred | Media asset library |
| `/projects/[id]/schedules` | Stage D | ⏳ Deferred | Publishing cadence and automation schedules |
| `/projects/[id]/publishing` | Stage D | ⏳ Deferred | Channel connectors and dispatch logs |

---

## Verification & Quality Gates

- `npm run build`: **Passing** (`exit code 0`, 20 static/dynamic routes generated cleanly).
- Design system: Fully migrated on Stage A and Stage B surfaces; no unbridged `slate-*`, `indigo-*`, or `bg-opacity-*`.
- Safeguards: Demo Mode blocks live writes without fake success; relative `/api/...` calls prevented.

---

## Known Verification Limitations & Constraints

1. **Production Integration Coverage:** Live Mode mutation testing was not performed in every package due to the absence of an isolated staging environment.
2. **Supabase Authentication Verification:** Full Supabase authentication was not tested with working local credentials; local builds default to Demo Mode.
3. **Build vs. Integration Scope:** Build/typecheck success does not replace comprehensive end-to-end integration testing against a live backend.
4. **Local Environment Defaults:** `MediaCoreDashboard/.env.local` currently lacks `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SUPABASE_URL`, causing local dev/test servers to operate in Demo Mode.
5. **Sandbox Network & CLI Authentication:** Local sandbox isolation prevents interactive OAuth logins. Vercel and Railway CLI authentications require execution on the host machine if manual deployments are triggered.
6. **Backend Immutability:** Backend repository `MediaCore` is strictly frozen and read-only. All dashboard operations must adhere to existing REST contracts.
