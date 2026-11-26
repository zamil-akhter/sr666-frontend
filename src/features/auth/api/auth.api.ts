import { apiClient } from '@/lib/apiClient'
import type { ApiResponse } from '@/types'
import type {
  AuthResponseData,
  BackendUser,
  LoginPayload,
  RegisterPayload,
  RevokeAllSessionsResult,
  RevokeSessionResult,
  UpdateMePayload,
  UserSessionItem,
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

  getSessions: (token: string) =>
    apiClient.get<ApiResponse<UserSessionItem[]>>('/auth/sessions', { token }),

  getSessionById: (token: string, id: string) =>
    apiClient.get<ApiResponse<UserSessionItem>>(
      `/auth/sessions/${encodeURIComponent(id)}`,
      { token },
    ),

  revokeSession: (token: string, id: string) =>
    apiClient.delete<ApiResponse<RevokeSessionResult>>(
      `/auth/sessions/${encodeURIComponent(id)}`,
      { token },
    ),

  revokeAllSessions: (token: string) =>
    apiClient.delete<ApiResponse<RevokeAllSessionsResult>>('/auth/sessions', {
      token,
    }),
} as const
