export type RecordsTabId =
  | 'statement'
  | 'bet-record'
  | 'report'
  | 'retrieve-balance'
  | 'deposit'
  | 'withdrawal'

export type DateRangeFilter = 'today' | 'yesterday' | '7d' | '30d' | 'all'

export interface RecordsTabItem {
  id: RecordsTabId
  label: string
}

export interface SelectOption<T extends string = string> {
  value: T
  label: string
}

export interface StatementRecord {
  id: string
  dateRange: Exclude<DateRangeFilter, 'all'>
  changeType: 'deposit' | 'withdrawal' | 'bonus' | 'bet' | 'payout'
  subcategory: string
  title: string
  amount: number
  balanceAfter: number
  referenceId: string
  timestamp: string
}

export interface BetRecordItem {
  id: string
  dateRange: Exclude<DateRangeFilter, 'all'>
  gameType: 'slot' | 'live' | 'cards' | 'fishing' | 'sports'
  platform: string
  gameName: string
  betAmount: number
  validBet: number
  winLoss: number
  status: 'settled' | 'pending'
  timestamp: string
}

export interface ReportPlatformRow {
  id: string
  dateRange: Exclude<DateRangeFilter, 'all'>
  platform: string
  gameType: string
  betCount: number
  totalBet: number
  validBet: number
  winLoss: number
}

export interface PlatformBalanceItem {
  id: string
  name: string
  category: 'slot' | 'live' | 'cards' | 'sports' | 'fishing'
  balance: number
}

export interface DepositRecordItem {
  id: string
  dateRange: Exclude<DateRangeFilter, 'all'>
  orderId: string
  method: string
  amount: number
  bonus: number
  status: 'success' | 'pending' | 'failed'
  timestamp: string
}

export interface WithdrawalRecordItem {
  id: string
  dateRange: Exclude<DateRangeFilter, 'all'>
  orderId: string
  method: string
  accountMask: string
  amount: number
  status: 'success' | 'processing' | 'rejected'
  timestamp: string
}
