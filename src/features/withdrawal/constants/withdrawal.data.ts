import type {
  ReceivingMethodOption,
  WithdrawalDateFilter,
  WithdrawalHistoryItem,
  WithdrawalTabItem,
} from '../types/withdrawal.types'

export const WITHDRAWAL_MAX_ACCOUNTS = 15

export const WITHDRAWAL_TABS: readonly WithdrawalTabItem[] = [
  { id: 'request', label: 'Request withdrawal' },
  { id: 'receiving-account', label: 'Receiving account' },
  { id: 'records', label: 'Withdrawal Records' },
] as const

export const RECEIVING_METHOD_OPTIONS: readonly ReceivingMethodOption[] = [
  {
    id: 'no-wallet',
    title: 'Not yet Linked',
    actionLabel: 'Link Now',
    offerBadge: '30-777',
    iconKind: 'no-wallet',
    accountLabel: 'NO Wallet ID / Phone',
    placeholderAccount: 'Enter NO Wallet ID or phone',
  },
  {
    id: 'easypaisa-no-wallet',
    title: 'Easypaisa (Not Only Wallet)',
    notePrefix: '(Withdraw with Easypaisa (Not Only Wallet), MAX ',
    noteHighlight: '777,777.00',
    actionLabel: 'Add',
    iconKind: 'easypaisa',
    accountLabel: 'Easypaisa Account Number',
    placeholderAccount: '03XX-XXXXXXX',
  },
  {
    id: 'bank-no-wallet',
    title: 'Bank card transfer (Not Only Wallet)',
    notePrefix: '(Withdraw with Bank card (Pakistan Not Only Wallet), MAX ',
    noteHighlight: '777,777.00',
    actionLabel: 'Add',
    iconKind: 'bank',
    accountLabel: 'IBAN / Bank Account Number',
    placeholderAccount: 'Enter account or IBAN',
  },
  {
    id: 'jazzcash-no-wallet',
    title: 'JazzCash (Not Only Wallet)',
    notePrefix: '(Withdraw with JazzCash (Not Only Wallet), MAX ',
    noteHighlight: '777,777.00',
    actionLabel: 'Add',
    iconKind: 'jazzcash',
    accountLabel: 'JazzCash Account Number',
    placeholderAccount: '03XX-XXXXXXX',
  },
  {
    id: 'easypaisa',
    title: 'Easypaisa',
    actionLabel: 'Add',
    iconKind: 'easypaisa',
    accountLabel: 'Easypaisa Number',
    placeholderAccount: '03XX-XXXXXXX',
  },
  {
    id: 'jazzcash',
    title: 'JazzCash',
    actionLabel: 'Add',
    iconKind: 'jazzcash',
    accountLabel: 'JazzCash Number',
    placeholderAccount: '03XX-XXXXXXX',
  },
  {
    id: 'bank-transfer',
    title: 'Bank Transfer',
    actionLabel: 'Add',
    iconKind: 'bank',
    accountLabel: 'Bank Account / IBAN',
    placeholderAccount: 'Enter account number',
  },
  {
    id: 'crypto',
    title: 'Crypto',
    actionLabel: 'Add',
    iconKind: 'crypto',
    accountLabel: 'USDT (TRC20) Address',
    placeholderAccount: 'T...',
  },
] as const

export const WITHDRAWAL_DATE_OPTIONS: readonly {
  value: WithdrawalDateFilter
  label: string
}[] = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'all', label: 'All Time' },
] as const

export const WITHDRAWAL_STATUS_FILTERS: readonly {
  value: string
  label: string
}[] = [
  { value: 'all', label: 'All Status' },
  { value: 'success', label: 'Completed' },
  { value: 'processing', label: 'Processing' },
  { value: 'rejected', label: 'Rejected' },
] as const

export const STATIC_WITHDRAWAL_HISTORY: readonly WithdrawalHistoryItem[] = [
  {
    id: 'mw-1',
    dateRange: 'yesterday',
    orderId: 'WDR-20270123-7741',
    method: 'JazzCash',
    accountMask: '**** 9034',
    amount: 1500,
    status: 'success',
    timestamp: '23 Jan 2027, 07:15 PM',
  },
  {
    id: 'mw-2',
    dateRange: '7d',
    orderId: 'WDR-20270120-3320',
    method: 'Easypaisa',
    accountMask: '**** 4821',
    amount: 2000,
    status: 'processing',
    timestamp: '20 Jan 2027, 03:40 PM',
  },
  {
    id: 'mw-3',
    dateRange: '30d',
    orderId: 'WDR-20270112-1198',
    method: 'Bank Transfer',
    accountMask: '**** 6612',
    amount: 5000,
    status: 'rejected',
    timestamp: '12 Jan 2027, 10:12 AM',
  },
] as const

export function hasWithdrawalPasswordSet(userId?: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = window.localStorage.getItem(
      `sr666-security-state:${userId ?? 'guest'}`,
    )
    if (!raw) return false
    const parsed = JSON.parse(raw) as { withdrawalPasswordSet?: boolean }
    return Boolean(parsed.withdrawalPasswordSet)
  } catch {
    return false
  }
}
