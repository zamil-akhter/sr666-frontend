import { apiClient } from '@/lib/apiClient'

interface ApiEnvelope<T> {
  statusCode: number
  message: string
  data: T
}

export interface WithdrawalPasswordStatusData {
  isWithdrawalPasswordSet: boolean
  withdrawalPasswordChangedAt: string | null
}

export interface SetWithdrawalPasswordPayload {
  withdrawalPassword: string
  confirmWithdrawalPassword: string
}

export const withdrawalPasswordApi = {
  getStatus: (token: string) =>
    apiClient.get<ApiEnvelope<WithdrawalPasswordStatusData>>(
      '/user/me/withdrawal-password',
      { token },
    ),

  setPassword: (payload: SetWithdrawalPasswordPayload, token: string) =>
    apiClient.post<ApiEnvelope<WithdrawalPasswordStatusData>>(
      '/user/me/withdrawal-password',
      payload,
      { token },
    ),
} as const
