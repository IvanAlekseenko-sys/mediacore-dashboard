export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

interface ApiEnvelope<T> {
  success?: boolean
  data?: T
  error?: string
  message?: string
  details?: unknown
}

/**
 * Fetch JSON and turn both HTTP and API-envelope failures into typed errors.
 */
export async function fetchJson<T = unknown>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options)
  const contentType = response.headers.get('content-type') ?? ''
  const payload: ApiEnvelope<T> | undefined = contentType.includes('application/json')
    ? await response.json() as ApiEnvelope<T>
    : undefined

  if (!response.ok) {
    throw new ApiError(payload?.error || payload?.message || `Request failed (${response.status})`, response.status, payload?.details)
  }

  if (payload?.success === false) {
    throw new ApiError(payload.error || payload.message || 'API request failed', response.status, payload.details)
  }

  return (payload?.data ?? payload) as T
}
