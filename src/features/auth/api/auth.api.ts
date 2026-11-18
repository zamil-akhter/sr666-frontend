import { apiClient } from '@/lib/apiClient'
import type { ApiResponse } from '@/types'
import type {
  AuthResponseData,
  BackendUser,
  LoginPayload,
  RegisterPayload,
  UpdateMePayload,
} from '../types/auth.types'

/**
 * Auth API endpoints colocated inside the auth feature module.
 */
export const authApi = {
  register: (payload: RegisterPayload) =>
    apiClient.post<ApiResponse<AuthResponseData>>('/auth/register', payload),

  login: (payload: LoginPayload) =>
    apiClient.post<ApiResponse<AuthResponseData>>('/auth/login', payload),

  logout: (token: string) =>
    apiClient.post<void>('/auth/logout', undefined, { token }),

  getCurrentUser: (token: string) =>
    apiClient.get<ApiResponse<BackendUser>>('/user/me', { token }),

  updateCurrentUser: (token: string, payload: UpdateMePayload) =>
    apiClient.patch<ApiResponse<BackendUser>>('/user/me', payload, { token }),
} as const
