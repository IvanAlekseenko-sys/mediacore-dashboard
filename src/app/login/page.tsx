'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { IS_AUTH_CONFIGURED } from '@/lib/config'

export default function LoginPage() {
  const router = useRouter()
  const { user, loading, signIn, signUp } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)]">
        <div className="text-[var(--text-muted)] text-[13px]">Loading...</div>
      </div>
    )
  }

  if (user) {
    router.push('/')
    return null
  }

  if (!IS_AUTH_CONFIGURED) {
    router.push('/')
    return null
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const result = isSignUp
        ? await signUp(email, password)
        : await signIn(email, password)

      if (result.error) {
        setError(result.error)
      } else if (!isSignUp) {
        router.push('/')
      }
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 shadow-[var(--glow-cyan)] flex items-center justify-center mx-auto mb-4">
            <span className="text-slate-950 font-extrabold text-xl">M</span>
          </div>
          <h1 className="text-[21px] font-bold tracking-tight text-[var(--text-primary)]">MediaCore</h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1">Sign in to Mission Control</p>
        </div>

        <form onSubmit={handleSubmit} className="mc-card bg-[var(--bg-surface-1)] rounded-xl border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-[var(--density-card-pad)] space-y-4">
          <div>
            <label htmlFor="email" className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-default)] text-[13px] focus:outline-none focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--ring-focus)] transition-colors"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-default)] text-[13px] focus:outline-none focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--ring-focus)] transition-colors"
              placeholder="Enter your password"
              required
              minLength={6}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="text-[13px] text-[var(--status-danger)] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] rounded-lg px-3 py-2"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 text-white border border-cyan-400/30 hover:from-blue-500 hover:to-cyan-500 shadow-[var(--glow-blue)] text-[13px] font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {submitting ? 'Signing in...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>

          <p className="text-center text-[13px] text-[var(--text-secondary)]">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => { setIsSignUp(!isSignUp); setError('') }}
              className="text-[var(--accent-cyan)] hover:text-[var(--accent-cyan-bright)] font-medium transition-colors"
            >
              {isSignUp ? 'Sign In' : 'Create one'}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}
