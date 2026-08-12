import { requestEnvelope } from './api-client'

/**
 * Legacy-compatible wrapper for the unified API client.
 *
 * Routes through the single authenticated HTTP transport (requestEnvelope),
 * which handles authorization, token refresh, errors, and parsing.
 *
 * Returns the raw { success, data } response body exactly as the legacy
 * fetchJson did — existing call sites read `result.data` and pass the full
 * response shape as the generic (e.g. fetchJson<{ data?: T[] }>).
 */
export async function fetchJson<T = any>(url: string, options?: RequestInit): Promise<T> {
  const envelope = await requestEnvelope<unknown>(url, options)
  return envelope as T
}
