import { apiClient } from '@/lib/apiClient'

interface ApiEnvelope<T> {
  statusCode: number
  message: string
  data: T
}

export interface SecurityQuestionOption {
  id: string
  question: string
  sortOrder: number
}

export interface SecurityQuestionListData {
  items: SecurityQuestionOption[]
}

export interface MySecurityQuestionData {
  hasSecurityQuestion: boolean
  questionId: string | null
  question: string | null
}

export interface SaveSecurityQuestionPayload {
  questionId: string
  answer: string
  confirmAnswer: string
}

export const securityQuestionApi = {
  listQuestions: () =>
    apiClient.get<ApiEnvelope<SecurityQuestionListData>>('/security-questions'),

  getMyQuestion: (token: string) =>
    apiClient.get<ApiEnvelope<MySecurityQuestionData>>(
      '/security-questions/me',
      { token },
    ),

  saveMyQuestion: (payload: SaveSecurityQuestionPayload, token: string) =>
    apiClient.post<ApiEnvelope<MySecurityQuestionData>>(
      '/security-questions/me',
      payload,
      { token },
    ),
} as const
