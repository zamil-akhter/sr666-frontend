import { env } from '@/config/env'
import { getDeviceHeaders } from '@/utils'
import type { ApiError } from '@/types'

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  token?: string
}

/**
 * Lightweight fetch wrapper providing typed JSON handling and normalized errors.
 * Swap or extend this module when adopting Axios or TanStack Query.
 */
async function request<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers, token, ...rest } = options
  const url = `${env.apiBaseUrl.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`

  const requestHeaders = new Headers(headers)
  const deviceHeaders = getDeviceHeaders()
  for (const [key, value] of Object.entries(deviceHeaders)) {
    if (!requestHeaders.has(key)) {
      requestHeaders.set(key, value)
    }
  }
  const isFormData = body instanceof FormData
  if (!requestHeaders.has('Content-Type') && body !== undefined && !isFormData) {
    requestHeaders.set('Content-Type', 'application/json')
  }
  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(url, {
    ...rest,
    headers: requestHeaders,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? body
          : JSON.stringify(body),
  })

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => null)
    const error: ApiError = {
      status: response.status,
      message:
        (errorPayload && typeof errorPayload === 'object' && 'message' in errorPayload
          ? String(errorPayload.message)
          : response.statusText) || 'Request failed',
      details: errorPayload,
    }
    throw error
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'GET' }),
  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'POST', body }),
  put: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'PUT', body }),
  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'PATCH', body }),
  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
} as const
