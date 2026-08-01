import { apiRequest } from './api-client'

/**
 * Compatibility wrapper for the unified API client.
 *
 * All MediaCore HTTP requests route through apiRequest (see api-client.ts),
 * which handles authorization, token refresh, errors, and parsing.
 * This keeps existing page call sites (fetchJson) on the single client
 * without maintaining a second HTTP abstraction.
 */
export async function fetchJson<T = any>(url: string, options?: RequestInit): Promise<T> {
  return apiRequest<T>(url, options)
}
