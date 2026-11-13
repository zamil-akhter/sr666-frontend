import { apiClient } from '@/lib/apiClient'
import type { ApiResponse } from '@/types'
import type {
  AuthSession,
  LoginCredentials,
  RegisterPayload,
  RegisterResponseData,
} from '../types/auth.types'

/**
 * Auth API endpoints colocated inside the auth feature module.
 */
export const authApi = {
  register: (payload: RegisterPayload) =>
    apiClient.post<ApiResponse<RegisterResponseData>>('/auth/register', payload),

  login: (credentials: LoginCredentials) =>
    apiClient.post<ApiResponse<AuthSession>>('/auth/login', credentials),

  logout: (token: string) =>
    apiClient.post<void>('/auth/logout', undefined, { token }),

  getCurrentUser: (token: string) =>
    apiClient.get<ApiResponse<AuthSession['user']>>('/auth/me', { token }),
} as const
