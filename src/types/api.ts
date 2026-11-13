/**
 * Standard envelope returned by backend API endpoints.
 */
export interface ApiResponse<T> {
  statusCode?: number
  data: T
  message?: string
}

/**
 * Normalized API error shape thrown by the HTTP client.
 */
export interface ApiError {
  status: number
  message: string
  code?: string
  details?: unknown
}

/**
 * Standard paginated list payload.
 */
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
