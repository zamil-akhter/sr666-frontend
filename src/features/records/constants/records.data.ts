import type {
  BetRecordItem,
  DateRangeFilter,
  DepositRecordItem,
  PlatformBalanceItem,
  RecordsTabItem,
  ReportPlatformRow,
  SelectOption,
  StatementRecord,
  WithdrawalRecordItem,
} from '../types/records.types'

export const RECORDS_TABS: readonly RecordsTabItem[] = [
  { id: 'statement', label: 'Statement' },
  { id: 'bet-record', label: 'Bet Record' },
  { id: 'report', label: 'Report' },
  { id: 'retrieve-balance', label: 'Retrieve Balance' },
  { id: 'deposit', label: 'Deposit Records' },
  { id: 'withdrawal', label: 'Withdrawal Records' },
] as const

export const DATE_RANGE_OPTIONS: readonly SelectOption<DateRangeFilter>[] = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'all', label: 'All Time' },
] as const

export const STATEMENT_CHANGE_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'Account change' },
  { value: 'deposit', label: 'Deposit' },
  { value: 'withdrawal', label: 'Withdrawal' },
  { value: 'bonus', label: 'Bonus' },
  { value: 'bet', label: 'Game Bet' },
  { value: 'payout', label: 'Game Payout' },
] as const

export const STATEMENT_SUBCATEGORY_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'Subcategory' },
  { value: 'Online Deposit', label: 'Online Deposit' },
  { value: 'Welcome Bonus', label: 'Welcome Bonus' },
  { value: 'Slot Win', label: 'Slot Win' },
  { value: 'Slot Wager', label: 'Slot Wager' },
  { value: 'Bank Transfer', label: 'Bank Transfer' },
] as const

export const BET_TYPE_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All Types' },
  { value: 'slot', label: 'Slot' },
  { value: 'live', label: 'Live' },
  { value: 'cards', label: 'Cards' },
  { value: 'fishing', label: 'Fishing' },
  { value: 'sports', label: 'Sports' },
] as const

export const BET_PLATFORM_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All Platforms' },
  { value: 'PG Soft', label: 'PG Soft' },
  { value: 'JILI', label: 'JILI' },
  { value: 'Evolution', label: 'Evolution' },
  { value: 'Spribe', label: 'Spribe' },
] as const

export const BET_GAME_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All Games' },
  { value: 'Fortune Tiger', label: 'Fortune Tiger' },
  { value: 'Super Ace', label: 'Super Ace' },
  { value: 'Lightning Roulette', label: 'Lightning Roulette' },
  { value: 'Aviator', label: 'Aviator' },
] as const

export const DEPOSIT_STATUS_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All Status' },
  { value: 'success', label: 'Success' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
] as const

export const WITHDRAWAL_STATUS_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All Status' },
  { value: 'success', label: 'Completed' },
  { value: 'processing', label: 'Processing' },
  { value: 'rejected', label: 'Rejected' },
] as const

export const STATIC_STATEMENT_RECORDS: readonly StatementRecord[] = [
  {
    id: 'st-1',
    dateRange: 'yesterday',
    changeType: 'deposit',
    subcategory: 'Online Deposit',
    title: 'JazzCash Online Deposit',
    amount: 2000,
    balanceAfter: 2000,
    referenceId: 'DEP2027012301',
    timestamp: '23 Jan 2027, 08:42 PM',
  },
  {
    id: 'st-2',
    dateRange: 'yesterday',
    changeType: 'bonus',
    subcategory: 'Welcome Bonus',
    title: 'First Deposit Bonus (+3%)',
    amount: 60,
    balanceAfter: 2060,
    referenceId: 'BON2027012302',
    timestamp: '23 Jan 2027, 08:42 PM',
  },
  {
    id: 'st-3',
    dateRange: '7d',
    changeType: 'bet',
    subcategory: 'Slot Wager',
    title: 'Fortune Tiger — Round #88412',
    amount: -250,
    balanceAfter: 1810,
    referenceId: 'BET2027012104',
    timestamp: '21 Jan 2027, 03:15 PM',
  },
  {
    id: 'st-4',
    dateRange: '7d',
    changeType: 'payout',
    subcategory: 'Slot Win',
    title: 'Fortune Tiger — Payout',
    amount: 620,
    balanceAfter: 2430,
    referenceId: 'WIN2027012105',
    timestamp: '21 Jan 2027, 03:16 PM',
  },
  {
    id: 'st-5',
    dateRange: '30d',
    changeType: 'withdrawal',
    subcategory: 'Bank Transfer',
    title: 'Withdrawal to EasyPaisa',
    amount: -1000,
    balanceAfter: 1430,
    referenceId: 'WDR2027011609',
    timestamp: '16 Jan 2027, 11:20 AM',
  },
] as const

export const STATIC_BET_RECORDS: readonly BetRecordItem[] = [
  {
    id: 'br-1',
    dateRange: 'yesterday',
    gameType: 'slot',
    platform: 'PG Soft',
    gameName: 'Fortune Tiger',
    betAmount: 250,
    validBet: 250,
    winLoss: 370,
    status: 'settled',
    timestamp: '23 Jan 2027, 09:12 PM',
  },
  {
    id: 'br-2',
    dateRange: '7d',
    gameType: 'slot',
    platform: 'JILI',
    gameName: 'Super Ace',
    betAmount: 500,
    validBet: 500,
    winLoss: -180,
    status: 'settled',
    timestamp: '20 Jan 2027, 06:40 PM',
  },
  {
    id: 'br-3',
    dateRange: '7d',
    gameType: 'live',
    platform: 'Evolution',
    gameName: 'Lightning Roulette',
    betAmount: 400,
    validBet: 400,
    winLoss: 800,
    status: 'settled',
    timestamp: '19 Jan 2027, 10:05 PM',
  },
  {
    id: 'br-4',
    dateRange: '30d',
    gameType: 'cards',
    platform: 'Spribe',
    gameName: 'Aviator',
    betAmount: 300,
    validBet: 300,
    winLoss: -300,
    status: 'settled',
    timestamp: '14 Jan 2027, 04:28 PM',
  },
] as const

export const STATIC_REPORT_ROWS: readonly ReportPlatformRow[] = [
  {
    id: 'rp-1',
    dateRange: 'yesterday',
    platform: 'PG Soft',
    gameType: 'Slot',
    betCount: 14,
    totalBet: 1850,
    validBet: 1850,
    winLoss: 420,
  },
  {
    id: 'rp-2',
    dateRange: '7d',
    platform: 'Evolution',
    gameType: 'Live',
    betCount: 6,
    totalBet: 2400,
    validBet: 2400,
    winLoss: 800,
  },
  {
    id: 'rp-3',
    dateRange: '7d',
    platform: 'JILI',
    gameType: 'Slot',
    betCount: 9,
    totalBet: 1350,
    validBet: 1350,
    winLoss: -240,
  },
  {
    id: 'rp-4',
    dateRange: '30d',
    platform: 'Spribe',
    gameType: 'Crash',
    betCount: 5,
    totalBet: 900,
    validBet: 900,
    winLoss: -300,
  },
] as const

export const STATIC_PLATFORM_BALANCES: readonly PlatformBalanceItem[] = [
  { id: 'pf-1', name: 'PG Soft', category: 'slot', balance: 0 },
  { id: 'pf-2', name: 'JILI Games', category: 'slot', balance: 0 },
  { id: 'pf-3', name: 'Evolution Live', category: 'live', balance: 0 },
  { id: 'pf-4', name: 'Spribe Crash', category: 'cards', balance: 0 },
  { id: 'pf-5', name: 'Pragmatic Play', category: 'slot', balance: 0 },
  { id: 'pf-6', name: 'Royal Fishing', category: 'fishing', balance: 0 },
] as const

export const STATIC_DEPOSIT_RECORDS: readonly DepositRecordItem[] = [
  {
    id: 'dp-1',
    dateRange: 'yesterday',
    orderId: 'DEP-20270123-8912',
    method: 'JazzCash Online',
    amount: 2000,
    bonus: 60,
    status: 'success',
    timestamp: '23 Jan 2027, 08:42 PM',
  },
  {
    id: 'dp-2',
    dateRange: '7d',
    orderId: 'DEP-20270120-4418',
    method: 'EasyPaisa',
    amount: 1000,
    bonus: 30,
    status: 'success',
    timestamp: '20 Jan 2027, 02:18 PM',
  },
  {
    id: 'dp-3',
    dateRange: '30d',
    orderId: 'DEP-20270114-1094',
    method: 'USDT (TRC20)',
    amount: 5000,
    bonus: 150,
    status: 'pending',
    timestamp: '14 Jan 2027, 07:05 PM',
  },
] as const

export const STATIC_WITHDRAWAL_RECORDS: readonly WithdrawalRecordItem[] = [
  {
    id: 'wd-1',
    dateRange: '7d',
    orderId: 'WDR-20270121-5521',
    method: 'EasyPaisa',
    accountMask: '**** 4821',
    amount: 1000,
    status: 'success',
    timestamp: '21 Jan 2027, 11:20 AM',
  },
  {
    id: 'wd-2',
    dateRange: '30d',
    orderId: 'WDR-20270115-3109',
    method: 'JazzCash',
    accountMask: '**** 9034',
    amount: 2500,
    status: 'processing',
    timestamp: '15 Jan 2027, 05:10 PM',
  },
] as const
