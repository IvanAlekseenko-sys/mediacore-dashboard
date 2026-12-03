# MediaCore Dashboard

## Project Overview

MediaCore Dashboard is a standalone Next.js web application serving as the Mission Control interface for managing multi-project media workflows. It provides a unified workspace for overseeing projects, reviewing generated content in a central queue, managing templates, configuring settings, and monitoring activity.

The dashboard is designed to connect to a REST API backend over HTTPS and authenticate users via Supabase Auth. When no backend environment variables are configured, it runs in a built-in **Demo Mode** with sample data and write-protection safeguards so the UI and workflows can be evaluated locally without external infrastructure.

## Key Features

- **Mission Control (`/`):** Cross-project overview with metric cards, active projects, and quick actions.
- **Review Queue (`/queue`):** Multi-project content review queue with concurrent loading and status filtering (e.g., `?status=failed`).
- **Project Management (`/projects`, `/projects/new`, `/projects/[id]`, `/projects/[id]/settings`):** Create, inspect, configure, archive, and delete projects with confirmation dialogs.
- **Template Center (`/templates`):** Browse and manage content templates aligned with `/api/templates/v2`.
- **Authentication & Guards (`/login`):** Supabase Auth integration with session handling and route guards.
- **Standalone Demo Mode:** Automatic fallback to sample projects with clear visual indicators and blocked live mutations when no backend is configured.
- **Theming & Localization:** Light, dark, and system themes using semantic Tailwind CSS v4 tokens, plus English and Russian localization.

## Technology Stack

- **Framework:** Next.js 15 (`15.5.20`, App Router)
- **UI Library:** React 19 (`19.2.7`)
- **Language:** TypeScript (`5.8`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Authentication:** Supabase JS (`@supabase/supabase-js`)
- **Deployment Target:** Vercel (standalone deployment)

## Architecture / Project Structure

```text
mediacore-dashboard/
├── src/
│   ├── app/                      # Next.js App Router pages (19 routes)
│   │   ├── page.tsx              # Mission Control home
│   │   ├── login/                # Supabase authentication
│   │   ├── queue/                # Global Review Queue
│   │   ├── templates/            # Template Center
│   │   ├── activity/             # Activity log
│   │   ├── ai/                   # AI provider overview
│   │   ├── settings/             # Global user preferences
│   │   └── projects/             # Project list, creation, detail & sub-views
│   │       ├── new/
│   │       └── [id]/             # overview, settings, content, prompts, ai-config,
│   │                             # assets, schedules, publishing
│   ├── components/               # Reusable UI components, theme provider, banners, dialogs
│   └── lib/                      # API client, config, auth helpers, demo data, utilities
├── next.config.js
├── postcss.config.js
├── tailwind.config.ts
└── tsconfig.json
```

The frontend communicates with an external backend API over HTTPS and has zero monorepo package dependencies so it can be built and deployed independently on Vercel.

## Installation and Setup

### Prerequisites

- Node.js 20 or higher
- npm

### Local Development

```bash
git clone https://github.com/IvanAlekseenko-sys/mediacore-dashboard.git
cd mediacore-dashboard
npm install
npm run dev
```

By default, the development server runs in **Demo Mode** if no backend or Supabase variables are set in `.env.local`.

### Production Build

```bash
npm run build
npm run start
```

## Configuration

Create a `.env.local` file in the project root to connect the dashboard to a live backend and Supabase instance:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | No | Base URL of the backend API (e.g. `https://your-api.example.com`). If omitted in production, the setup screen / Demo Mode is used. |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL for authentication. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Public Supabase anon key for client-side auth. |

Do not commit `.env.local` or any real credentials to version control.

## Current Status

**In active development (Stages A & B complete; Stage C planned).**

- **Completed:** Design system foundation (Stage A) and core platform surfaces (Stage B: Mission Control, Login, Settings, Projects core flows, Review Queue, Template Center). `npm run build` passes cleanly across all routes.
- **Planned:** Stage C (deep content workflows and carousel studio under `/projects/[id]/content/*`) and Stage D (prompts, AI configuration, assets, schedules, and publishing sub-pages).
- **Known Limitations:** Live end-to-end mutation coverage against a staging environment is partial; local runs default to Demo Mode; real-time WebSocket updates are not yet implemented.

## AI-assisted Development

This project is developed using AI assistants and coding agents as part of the engineering workflow. Requirements, design system direction, route architecture, API integration, verification, and iterative refinements are managed and reviewed manually throughout development.
