export type DepositTabId = 'online' | 'crypto'

export type DepositMethodIconKey =
  | 'no-wallet'
  | 'jazzcash'
  | 'jazzcash-scan'
  | 'easypaisa'
  | 'usdt'
  | 'btc'
  | 'eth'

export interface DepositMethod {
  id: string
  tab: DepositTabId
  label: string
  iconKey: DepositMethodIconKey
  badge?: string
  min: number
  max: number
  currencySymbol: string
}

export interface DepositAmountPreset {
  amount: number
  bonus: number
}

export interface DepositPromotionTier {
  id: string
  rewardLabel: string
  conditionLabel: string
  minAmount: number
  highlightRemaining?: boolean
}
