/**
 * Fetch wrapper that handles JSON response typing.
 * Avoids TypeScript 'unknown' type errors from Response.json().
 */
export async function fetchJson<T = any>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options)
  return response.json() as Promise<T>
}
