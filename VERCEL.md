# MediaCore Dashboard — Vercel Deployment

## Live URL

https://mediacore-dashboard-eb1o-eight.vercel.app

**Status: Production Mode** — connected to Railway API

## GitHub

https://github.com/IvanAlekseenko-sys/mediacore-dashboard

## Auto-Deploy

Every push to `main` triggers automatic deployment on Vercel.

## Connect Railway API

1. Open Vercel Dashboard → Settings → Environment Variables
2. Add variable:
   - Key: `NEXT_PUBLIC_API_URL`
   - Value: `https://your-api.up.railway.app`
   - Environment: Production
3. Click "Redeploy"

## Build Configuration

| Setting | Value |
|---------|-------|
| Framework | Next.js |
| Root Directory | `/` |
| Build Command | `npm run build` |
| Output Directory | `.next` |
| Node.js | 20.x |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | No | Railway API URL. Without it, dashboard shows demo data. |

## Tech Stack

- Next.js 15.5.20
- React 19.2.7
- Tailwind CSS v4
- TypeScript

## Troubleshooting

### Build fails with "Vulnerable version"
Upgrade Next.js to latest stable: `npm install next@latest`

### Styles not applied
Ensure `postcss.config.js` has `@tailwindcss/postcss` plugin and `globals.css` uses `@import "tailwindcss"` (v4 syntax).

### 404 on deployment
Check Vercel project settings — Root Directory should be `/`, Framework should be `Next.js`.
