export type MessageCenterTabId =
  | 'support'
  | 'news'
  | 'notice'
  | 'marquee'
  | 'feedback'

export interface MessageCenterTab {
  id: MessageCenterTabId
  label: string
  badge?: number
}

export const SupportPlatformEnum = {
  WHATSAPP: 'WHATSAPP',
  TELEGRAM: 'TELEGRAM',
  FACEBOOK: 'FACEBOOK',
  INSTAGRAM: 'INSTAGRAM',
} as const
export type SupportPlatformEnum =
  (typeof SupportPlatformEnum)[keyof typeof SupportPlatformEnum]

export interface SupportChannelItem {
  id: string
  platform: SupportPlatformEnum
  nickname: string
  handle: string
  url: string
  isOnline: boolean
  sortOrder: number
}

export interface SupportChannelListData {
  items: SupportChannelItem[]
}

export type SupportChannelId = 'whatsapp' | 'facebook' | 'telegram' | 'instagram'

export interface SupportChannel {
  id: SupportChannelId
  nickname: string
  handle: string
  onlineTime: string
  url: string
}

export const FaqCategoryEnum = {
  OTHER: 'OTHER',
  CASHOUT: 'CASHOUT',
  RELOAD: 'RELOAD',
  GAME: 'GAME',
} as const
export type FaqCategoryEnum =
  (typeof FaqCategoryEnum)[keyof typeof FaqCategoryEnum]

export interface ApiFaqItem {
  id: string
  category: FaqCategoryEnum
  question: string
  answer: string
  sortOrder: number
}

export interface FaqListData {
  items: ApiFaqItem[]
}

export type FaqCategoryId = 'other' | 'cashout' | 'reload' | 'game'

export interface FaqCategory {
  id: FaqCategoryId
  label: string
}

export interface FaqItem {
  id: string
  categoryId: FaqCategoryId
  question: string
  answer: string
}

export interface MessageItem {
  id: string
  title: string
  summary: string
  timestamp: string
  unread?: boolean
}

export const MessageCenterTypeEnum = {
  NEWS: 'NEWS',
  NOTICE: 'NOTICE',
  MARQUEE: 'MARQUEE',
} as const
export type MessageCenterTypeEnum =
  (typeof MessageCenterTypeEnum)[keyof typeof MessageCenterTypeEnum]

export interface MessageCenterItem {
  id: string
  type: MessageCenterTypeEnum
  title: string
  body: string
  isPinned: boolean
  startsAt: string | null
  endsAt: string | null
  isRead: boolean
  isArchived?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface PaginatedMessagesData {
  items: MessageCenterItem[]
  pagination: {
    limit: number
    nextCursor: string | null
    hasNextPage: boolean
  }
}

export interface GetMessagesParams {
  cursor?: string | null
  limit?: number
  type?: MessageCenterTypeEnum
  search?: string
  archived?: boolean
}

export interface MessageCenterUnreadCounts {
  total: number
  byType: Record<MessageCenterTypeEnum, number>
}

export const FeedbackTypeEnum = {
  FEATURE_SUGGESTION: 'FEATURE_SUGGESTION',
  UI_UX: 'UI_UX',
  BUG_REPORT: 'BUG_REPORT',
  DEPOSIT_WITHDRAWAL: 'DEPOSIT_WITHDRAWAL',
  GAME_ISSUE: 'GAME_ISSUE',
  OTHER: 'OTHER',
} as const
export type FeedbackTypeEnum =
  (typeof FeedbackTypeEnum)[keyof typeof FeedbackTypeEnum]

export const FeedbackStatusEnum = {
  PENDING: 'PENDING',
  ADOPTED: 'ADOPTED',
  REJECTED: 'REJECTED',
} as const
export type FeedbackStatusEnum =
  (typeof FeedbackStatusEnum)[keyof typeof FeedbackStatusEnum]

export const FeedbackAttachmentKindEnum = {
  IMAGE: 'IMAGE',
  VIDEO: 'VIDEO',
} as const
export type FeedbackAttachmentKindEnum =
  (typeof FeedbackAttachmentKindEnum)[keyof typeof FeedbackAttachmentKindEnum]

export interface FeedbackTypeOption {
  value: FeedbackTypeEnum
  label: string
}

export interface FeedbackAttachmentMetadata {
  url: string
  kind: FeedbackAttachmentKindEnum
  name: string
  sizeBytes: number
}

export interface FeedbackAttachment extends FeedbackAttachmentMetadata {
  id: string
  previewUrl?: string
}

export interface CreateFeedbackPayload {
  type: FeedbackTypeEnum
  content: string
  attachments?: FeedbackAttachmentMetadata[]
}

export interface FeedbackEntry {
  id: string
  userId: string
  type: FeedbackTypeEnum
  content: string
  attachments: FeedbackAttachmentMetadata[]
  status: FeedbackStatusEnum
  rewardAmount: string
  isRewardClaimed: boolean
  claimedAt?: string
  adminNote?: string
  reviewedBy?: string
  createdAt?: string
  updatedAt?: string
}

export interface FeedbackPaginationMeta {
  limit: number
  nextCursor: string | null
  hasNextPage: boolean
}

export interface PaginatedFeedbacksData {
  items: FeedbackEntry[]
  pagination: FeedbackPaginationMeta
}

export interface GetMyFeedbacksParams {
  cursor?: string | null
  limit?: number
  status?: FeedbackStatusEnum
}

export interface ClaimFeedbackRewardData {
  feedback: FeedbackEntry
  creditedAmount: string
  availableBalance: string
  transactionReferenceId: string
}
