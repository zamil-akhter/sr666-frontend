export type WithdrawalTabId =
  | 'request'
  | 'receiving-account'
  | 'records'

export type WithdrawalChannelId =
  | 'no-wallet'
  | 'normal'
  | 'crypto'

export type WithdrawalMethodId =
  | 'no-wallet'
  | 'easypaisa-no-wallet'
  | 'bank-no-wallet'
  | 'jazzcash-no-wallet'
  | 'easypaisa'
  | 'jazzcash'
  | 'bank-transfer'
  | 'crypto'

export type WithdrawalDateFilter = 'today' | 'yesterday' | '7d' | '30d' | 'all'

export interface WithdrawalTabItem {
  id: WithdrawalTabId
  label: string
}

export interface ReceivingMethodOption {
  id: WithdrawalMethodId
  title: string
  subtitle?: string
  notePrefix?: string
  noteHighlight?: string
  actionLabel: string
  offerBadge?: string
  iconKind: 'no-wallet' | 'easypaisa' | 'jazzcash' | 'bank' | 'crypto'
  placeholderAccount: string
  accountLabel: string
}

export interface LinkedReceivingAccount {
  id: string
  methodId: WithdrawalMethodId
  label: string
  accountName: string
  accountValue: string
}

export interface WithdrawalHistoryItem {
  id: string
  dateRange: Exclude<WithdrawalDateFilter, 'all'>
  orderId: string
  method: string
  accountMask: string
  amount: number
  status: 'success' | 'processing' | 'rejected'
  timestamp: string
}
