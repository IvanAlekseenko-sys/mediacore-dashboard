/**
 * Dashboard API Configuration
 *
 * All API communication goes through this config.
 * Shows setup instructions if NEXT_PUBLIC_API_URL is not set.
 */

function getApiUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL
  if (url) return url

  // In development, fallback to localhost
  if (process.env.NODE_ENV !== 'production') {
    return 'http://localhost:3000'
  }

  // In production, return empty — components will show setup screen
  return ''
}

export const API_URL = getApiUrl()
export const IS_CONFIGURED = API_URL !== ''

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
export const IS_AUTH_CONFIGURED = !!(SUPABASE_URL && SUPABASE_ANON_KEY)

export function apiPath(path: string): string {
  return `${API_URL}${path}`
}
