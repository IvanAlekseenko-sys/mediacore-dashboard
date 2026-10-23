'use client'

import { IS_CONFIGURED, API_URL } from '@/lib/config'

export function SetupBanner() {
  if (IS_CONFIGURED) return null

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-8">
      <div className="max-w-lg w-full bg-[var(--bg-surface-1)] rounded-2xl shadow-[var(--shadow-elevated)] border border-[var(--border-default)] p-8">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-[var(--glow-cyan)]">
            <span className="text-slate-950 font-extrabold text-xl">M</span>
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">MediaCore</h1>
          <p className="text-[var(--text-secondary)] mt-1 text-sm">Mission Control Dashboard</p>
        </div>

        <div className="bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <span className="text-[var(--status-warning)] text-lg">⚠</span>
            <div>
              <div className="font-medium text-[var(--text-primary)] text-sm">API not configured</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">
                Set{' '}
                <code className="bg-[var(--bg-surface-2)] px-1.5 py-0.5 rounded font-mono text-[var(--accent-cyan)]">
                  NEXT_PUBLIC_API_URL
                </code>{' '}
                in your environment variables.
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-[var(--text-primary)] text-sm">Setup Steps</h3>
          <ol className="space-y-3 text-sm text-[var(--text-secondary)]">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--accent-cyan-border)] rounded-full flex items-center justify-center text-xs font-bold">
                1
              </span>
              <span>Deploy the API to Railway (see RAILWAY.md)</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--accent-cyan-border)] rounded-full flex items-center justify-center text-xs font-bold">
                2
              </span>
              <span>
                Get your Railway API URL (e.g.{' '}
                <code className="font-mono text-xs text-[var(--text-primary)]">
                  https://api-xxx.up.railway.app
                </code>
                )
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--accent-cyan-border)] rounded-full flex items-center justify-center text-xs font-bold">
                3
              </span>
              <span>In Vercel Dashboard → Settings → Environment Variables, add:</span>
            </li>
          </ol>

          <div className="bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] rounded-lg p-4 font-mono text-xs">
            <div className="text-[var(--text-muted)]"># Key</div>
            <div className="text-emerald-400">NEXT_PUBLIC_API_URL</div>
            <div className="text-[var(--text-muted)] mt-2"># Value</div>
            <div className="text-emerald-400">https://api-xxx.up.railway.app</div>
          </div>

          <ol className="space-y-3 text-sm text-[var(--text-secondary)]" start={4}>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--accent-cyan-border)] rounded-full flex items-center justify-center text-xs font-bold">
                4
              </span>
              <span>Click &ldquo;Redeploy&rdquo; in Vercel</span>
            </li>
          </ol>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)] font-mono">
          Current env: <code>NEXT_PUBLIC_API_URL</code> = <code>{API_URL || '(not set)'}</code>
        </div>
      </div>
    </div>
  )
}
