// Public API for the support feature.
export { messageCenterApi } from './api/messageCenter.api'
export { supportChannelsApi } from './api/supportChannels.api'
export { SupportView } from './components/SupportView'
export type { SupportViewProps } from './components/SupportView'
export { MessageCenterTypeEnum, SupportPlatformEnum } from './types/support.types'
export type {
  FaqCategory,
  FaqCategoryId,
  FaqItem,
  FeedbackAttachment,
  FeedbackEntry,
  MessageCenterItem,
  MessageCenterTab,
  MessageCenterTabId,
  MessageCenterUnreadCounts,
  MessageItem,
  SupportChannel,
  SupportChannelId,
  SupportChannelItem,
  SupportChannelListData,
} from './types/support.types'
