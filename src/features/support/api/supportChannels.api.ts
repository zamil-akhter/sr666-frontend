import { apiClient } from '@/lib/apiClient'
import type {
  SupportChannelItem,
  SupportChannelListData,
  SupportPlatformEnum,
} from '../types/support.types'

interface ApiEnvelope<T> {
  statusCode: number
  message: string
  data: T
}

export const supportChannelsApi = {
  listChannels: (platform?: SupportPlatformEnum) => {
    const query = platform ? `?platform=${encodeURIComponent(platform)}` : ''
    return apiClient.get<ApiEnvelope<SupportChannelListData>>(
      `/support-channels${query}`,
    )
  },

  getChannelById: (id: string) =>
    apiClient.get<ApiEnvelope<SupportChannelItem>>(
      `/support-channels/${encodeURIComponent(id)}`,
    ),
} as const
