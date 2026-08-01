import { apiRequest, setToastHandler } from './api-client'

export { setToastHandler }

// Projects
export const projects = {
  list: () => apiRequest<any[]>('/api/projects'),
  get: (id: string) => apiRequest<any>(`/api/projects/${id}`),
  getDetails: (id: string) => apiRequest<any>(`/api/projects/${id}/details`),
  create: (data: any) => apiRequest<any>('/api/projects', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiRequest<any>(`/api/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  archive: (id: string) => apiRequest<any>(`/api/projects/${id}/archive`, { method: 'POST' }),
  duplicate: (id: string) => apiRequest<any>(`/api/projects/${id}/duplicate`, { method: 'POST' }),
  delete: (id: string) => apiRequest<any>(`/api/projects/${id}`, { method: 'DELETE' }),
}

// Templates
export const templates = {
  list: () => apiRequest<any[]>('/api/templates'),
  get: (id: string) => apiRequest<any>(`/api/templates/${id}`),
  byCategory: (category: string) => apiRequest<any[]>(`/api/templates/category/${category}`),
}

// Brands (legacy alias)
export const brands = projects

// Content
export const content = {
  listByBrand: (brandId: string, status?: string) =>
    apiRequest<any[]>(`/api/content/brand/${brandId}${status ? `?status=${status}` : ''}`),
  get: (id: string) => apiRequest<any>(`/api/content/${id}`),
  generate: (brandId: string, topic?: string) =>
    apiRequest<any>(`/api/content/brand/${brandId}/generate-now`, {
      method: 'POST',
      body: JSON.stringify({ topic }),
    }),
  approve: (id: string) =>
    apiRequest<any>(`/api/content/${id}/approve`, { method: 'POST' }),
  update: (id: string, data: any) =>
    apiRequest<any>(`/api/content/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
}

// Publishing
export const publishes = {
  listByBrand: (brandId: string) => apiRequest<any[]>(`/api/publishes/brand/${brandId}`),
  publish: (contentId: string, platform: string) =>
    apiRequest<any>(`/api/publishes/content/${contentId}`, {
      method: 'POST',
      body: JSON.stringify({ platform }),
    }),
}

// Schedules
export const schedules = {
  listByBrand: (brandId: string) => apiRequest<any[]>(`/api/schedules/brand/${brandId}`),
  create: (brandId: string, data: any) =>
    apiRequest<any>(`/api/schedules/brand/${brandId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: any) =>
    apiRequest<any>(`/api/schedules/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
}

// Analytics
export const analytics = {
  overview: () => apiRequest<any>('/api/analytics/overview'),
  project: (brandId: string) => apiRequest<any>(`/api/analytics/project/${brandId}`),
}

// AI
export const ai = {
  providers: () => apiRequest<any[]>('/api/ai/providers'),
  usage: () => apiRequest<any>('/api/ai/usage'),
}
