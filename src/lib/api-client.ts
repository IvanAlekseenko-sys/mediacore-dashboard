import { API_URL, IS_CONFIGURED } from './config'
import { getAccessToken } from './auth-store'

export interface APIResponse<T> {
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
 * Single authenticated HTTP transport.
 * Attaches auth, handles 401 redirect, error toasts, and envelope parsing.
 * Returns the FULL { success, data } envelope.
 *
 * apiRequest() and fetchJson() both route through this function —
 * there is exactly one HTTP abstraction in the application.
 */
export async function requestEnvelope<T>(path: string, options: RequestInit = {}): Promise<APIResponse<T>> {
  if (!IS_CONFIGURED && !path.startsWith('http')) {
    const message = 'Demo Mode — configure NEXT_PUBLIC_API_URL to perform live backend operations.'
    showError(message)
    throw new Error(message)
  }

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

  return json
}

/**
 * The single authenticated API client — returns the unwrapped data payload.
 * Every typed api.* wrapper uses this.
 */
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const json = await requestEnvelope<T>(path, options)
  return json.data as T
}
