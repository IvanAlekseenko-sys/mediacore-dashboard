import { API_URL } from './config.js'
import { getAccessToken } from './auth-store.js'

interface APIResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

let toastFn: ((message: string, type?: 'success' | 'error' | 'info') => void) | null = null

export function setToastHandler(fn: typeof toastFn): void {
  toastFn = fn
}

function showError(message: string): void {
  if (toastFn) {
    toastFn(message, 'error')
  }
}

async function fetchAPI<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getAccessToken()

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  })

  if (response.status === 401) {
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      window.location.href = '/login'
    }
    throw new Error('Authentication required')
  }

  if (!response.ok) {
    const message = `Request failed (${response.status})`
    showError(message)
    throw new Error(message)
  }

  const json: APIResponse<T> = await response.json()

  if (!json.success) {
    showError(json.error || 'API request failed')
    throw new Error(json.error || 'API request failed')
  }

  return json.data as T
}

// Projects
export const projects = {
  list: () => fetchAPI<any[]>('/api/projects'),
  get: (id: string) => fetchAPI<any>(`/api/projects/${id}`),
  getDetails: (id: string) => fetchAPI<any>(`/api/projects/${id}/details`),
  create: (data: any) => fetchAPI<any>('/api/projects', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchAPI<any>(`/api/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  archive: (id: string) => fetchAPI<any>(`/api/projects/${id}/archive`, { method: 'POST' }),
  duplicate: (id: string) => fetchAPI<any>(`/api/projects/${id}/duplicate`, { method: 'POST' }),
  delete: (id: string) => fetchAPI<any>(`/api/projects/${id}`, { method: 'DELETE' }),
}

// Templates
export const templates = {
  list: () => fetchAPI<any[]>('/api/templates'),
  get: (id: string) => fetchAPI<any>(`/api/templates/${id}`),
  byCategory: (category: string) => fetchAPI<any[]>(`/api/templates/category/${category}`),
}

// Brands (legacy alias)
export const brands = projects

// Content
export const content = {
  listByBrand: (brandId: string, status?: string) =>
    fetchAPI<any[]>(`/api/content/brand/${brandId}${status ? `?status=${status}` : ''}`),
  get: (id: string) => fetchAPI<any>(`/api/content/${id}`),
  generate: (brandId: string, topic?: string) =>
    fetchAPI<any>(`/api/content/brand/${brandId}/generate-now`, {
      method: 'POST',
      body: JSON.stringify({ topic }),
    }),
  approve: (id: string) =>
    fetchAPI<any>(`/api/content/${id}/approve`, { method: 'POST' }),
  update: (id: string, data: any) =>
    fetchAPI<any>(`/api/content/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
}

// Publishing
export const publishes = {
  listByBrand: (brandId: string) => fetchAPI<any[]>(`/api/publishes/brand/${brandId}`),
  publish: (contentId: string, platform: string) =>
    fetchAPI<any>(`/api/publishes/content/${contentId}`, {
      method: 'POST',
      body: JSON.stringify({ platform }),
    }),
}

// Schedules
export const schedules = {
  listByBrand: (brandId: string) => fetchAPI<any[]>(`/api/schedules/brand/${brandId}`),
  create: (brandId: string, data: any) =>
    fetchAPI<any>(`/api/schedules/brand/${brandId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: any) =>
    fetchAPI<any>(`/api/schedules/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
}

// Analytics
export const analytics = {
  overview: () => fetchAPI<any>('/api/analytics/overview'),
  project: (brandId: string) => fetchAPI<any>(`/api/analytics/project/${brandId}`),
}

// AI
export const ai = {
  providers: () => fetchAPI<any[]>('/api/ai/providers'),
  usage: () => fetchAPI<any>('/api/ai/usage'),
}
