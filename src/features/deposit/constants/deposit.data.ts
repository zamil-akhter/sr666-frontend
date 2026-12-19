import type {
  DepositAmountPreset,
  DepositMethod,
  DepositPromotionTier,
  DepositTabId,
} from '../types/deposit.types'

/**
 * Static deposit configuration structured to swap cleanly with backend API data later.
 */
export const DEPOSIT_TABS: readonly {
  id: DepositTabId
  label: string
  badge: string
}[] = [
  { id: 'online', label: 'Online deposit', badge: '+3%' },
  { id: 'crypto', label: 'Crypto', badge: '+3%' },
] as const

export const DEPOSIT_METHODS: readonly DepositMethod[] = [
  {
    id: 'no-wallet',
    tab: 'online',
    label: 'No Wallet',
    iconKey: 'no-wallet',
    badge: '+3%',
    min: 100,
    max: 20000,
    currencySymbol: 'Rs',
  },
  {
    id: 'jazzcash',
    tab: 'online',
    label: 'JazzCash',
    iconKey: 'jazzcash',
    min: 100,
    max: 20000,
    currencySymbol: 'Rs',
  },
  {
    id: 'jazzcash-scan',
    tab: 'online',
    label: 'JazzCash-Scan code',
    iconKey: 'jazzcash-scan',
    min: 100,
    max: 20000,
    currencySymbol: 'Rs',
  },
  {
    id: 'jazzcash-alt',
    tab: 'online',
    label: 'JazzCash-',
    iconKey: 'jazzcash',
    min: 100,
    max: 20000,
    currencySymbol: 'Rs',
  },
  {
    id: 'easypaisa',
    tab: 'online',
    label: 'EasyPaisa-',
    iconKey: 'easypaisa',
    min: 100,
    max: 20000,
    currencySymbol: 'Rs',
  },
  {
    id: 'usdt-trc20',
    tab: 'crypto',
    label: 'USDT (TRC20)',
    iconKey: 'usdt',
    badge: '+3%',
    min: 10,
    max: 50000,
    currencySymbol: 'USDT',
  },
  {
    id: 'usdt-bep20',
    tab: 'crypto',
    label: 'USDT (BEP20)',
    iconKey: 'usdt',
    badge: '+3%',
    min: 10,
    max: 50000,
    currencySymbol: 'USDT',
  },
  {
    id: 'btc',
    tab: 'crypto',
    label: 'Bitcoin (BTC)',
    iconKey: 'btc',
    min: 20,
    max: 50000,
    currencySymbol: 'USDT',
  },
  {
    id: 'eth',
    tab: 'crypto',
    label: 'Ethereum (ETH)',
    iconKey: 'eth',
    min: 20,
    max: 50000,
    currencySymbol: 'USDT',
  },
] as const

export const ONLINE_AMOUNT_PRESETS: readonly DepositAmountPreset[] = [
  { amount: 200, bonus: 200 },
  { amount: 500, bonus: 200 },
  { amount: 1000, bonus: 1777 },
  { amount: 3000, bonus: 1777 },
  { amount: 5000, bonus: 9554 },
  { amount: 10000, bonus: 9554 },
] as const

export const CRYPTO_AMOUNT_PRESETS: readonly DepositAmountPreset[] = [
  { amount: 20, bonus: 0.6 },
  { amount: 50, bonus: 1.5 },
  { amount: 100, bonus: 3 },
  { amount: 300, bonus: 9 },
  { amount: 500, bonus: 15 },
  { amount: 1000, bonus: 30 },
] as const

export const DEPOSIT_PROMOTIONS: readonly DepositPromotionTier[] = [
  {
    id: 'first-200',
    rewardLabel: 'Reward 30.00-200.00',
    conditionLabel: 'First Deposit ≥ 200',
    minAmount: 200,
  },
  {
    id: 'first-1000',
    rewardLabel: 'Reward 100.00-1,000.00',
    conditionLabel: 'First Deposit ≥ 1,000',
    minAmount: 1000,
  },
  {
    id: 'total-1000',
    rewardLabel: 'Reward 7.00-777.00',
    conditionLabel: 'Total deposit ≥ 1,000',
    minAmount: 1000,
    highlightRemaining: true,
  },
  {
    id: 'first-3000',
    rewardLabel: 'Reward 250.00-2,500.00',
    conditionLabel: 'First Deposit ≥ 3,000',
    minAmount: 3000,
  },
  {
    id: 'single-5000',
    rewardLabel: 'Reward 500.00-9,554.00',
    conditionLabel: 'Single Deposit ≥ 5,000',
    minAmount: 5000,
  },
] as const

export const DEFAULT_PROMO_SECONDS = 5 * 3600 + 50 * 60 + 37
