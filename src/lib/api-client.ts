import { API_URL } from './config'
import { getAccessToken } from './auth-store'

interface APIResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

let toastFn: ((message: string, type?: 'success' | 'error' | 'info') => void) | null = null

export function setToastHandler(fn: (message: string, type?: 'success' | 'error' | 'info') => void): void {
  toastFn = fn
}

function showError(message: string): void {
  if (toastFn) {
    toastFn(message, 'error')
  }
}

function redirectToLogin(): void {
  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}

/**
 * The single authenticated API client.
 * Every request to the MediaCore API must pass through this function.
 *
 * Responsibilities:
 * - Attaches Authorization: Bearer <token> from the session
 * - Redirects to /login on 401 (expired/invalid token)
 * - Surfaces non-401 errors via toast
 * - Parses the { success, data } envelope
 * - Logs API traffic
 */
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken()
  const url = path.startsWith('http') ? path : `${API_URL}${path}`

  if (process.env.NODE_ENV === 'development') {
    console.log(`[API] ${options.method || 'GET'} ${url}`)
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (response.status === 401) {
    redirectToLogin()
    throw new Error('Authentication required')
  }

  const json: APIResponse<T> = await response.json()

  if (!response.ok) {
    const message = json.error || `Request failed (${response.status})`
    showError(message)
    throw new Error(message)
  }

  if (!json.success) {
    const message = json.error || 'API request failed'
    showError(message)
    throw new Error(message)
  }

  return json.data as T
}
