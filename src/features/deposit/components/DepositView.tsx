import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import {
  BlockchainIcon,
  Button,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DeviceIcon,
  GiftIcon,
  RecordsIcon,
  RefreshIcon,
  SupportIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { cn } from '@/utils'
import {
  CRYPTO_AMOUNT_PRESETS,
  DEFAULT_PROMO_SECONDS,
  DEPOSIT_METHODS,
  DEPOSIT_PROMOTIONS,
  DEPOSIT_TABS,
  ONLINE_AMOUNT_PRESETS,
} from '../constants/deposit.data'
import type { DepositTabId } from '../types/deposit.types'
import { DepositMethodBadge } from './DepositMethodBadge'
import './Deposit.css'

export interface DepositViewProps {
  onNavigate: (path: AppRoutePath) => void
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds)
  const hrs = Math.floor(safe / 3600)
  const mins = Math.floor((safe % 3600) / 60)
  const secs = safe % 60
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':')
}

function formatPresetNumber(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })
}

function formatBonusNumber(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/**
 * Responsive static Deposit screen matching the mobile reference layout
 * and expanding into a balanced two-column view on desktop.
 */
export function DepositView({ onNavigate }: DepositViewProps) {
  const [activeTab, setActiveTab] = useState<DepositTabId>('online')
  const [selectedMethodId, setSelectedMethodId] = useState<string>('no-wallet')
  const [amountInput, setAmountInput] = useState('')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isPromosExpanded, setIsPromosExpanded] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(DEFAULT_PROMO_SECONDS)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : DEFAULT_PROMO_SECONDS))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const methods = useMemo(
    () => DEPOSIT_METHODS.filter((item) => item.tab === activeTab),
    [activeTab],
  )

  const selectedMethod = useMemo(
    () => methods.find((item) => item.id === selectedMethodId) ?? methods[0],
    [methods, selectedMethodId],
  )

  const presets =
    activeTab === 'online' ? ONLINE_AMOUNT_PRESETS : CRYPTO_AMOUNT_PRESETS

  const parsedAmount = Number(amountInput)
  const hasInput = amountInput.trim().length > 0
  const isAmountValid =
    hasInput &&
    Number.isFinite(parsedAmount) &&
    parsedAmount >= selectedMethod.min &&
    parsedAmount <= selectedMethod.max
  const showRangeError = hasInput && !isAmountValid

  const matchedPreset = presets.find((p) => p.amount === parsedAmount) ?? null
  const extraCashback = isAmountValid ? parsedAmount * 0.03 : 0

  const visiblePromotions = isPromosExpanded
    ? DEPOSIT_PROMOTIONS
    : DEPOSIT_PROMOTIONS.slice(0, 3)

  function handleTabChange(nextTab: DepositTabId) {
    setActiveTab(nextTab)
    const first = DEPOSIT_METHODS.find((item) => item.tab === nextTab)
    if (first) {
      setSelectedMethodId(first.id)
    }
    setAmountInput('')
  }

  function handleRefreshBalance() {
    setIsRefreshing(true)
    toast.info('Balance refreshed (demo mode).')
    window.setTimeout(() => setIsRefreshing(false), 600)
  }

  function handleOpenHistory() {
    toast.info('Deposit history will be available once APIs are connected.')
  }

  function handleAmountChange(rawValue: string) {
    const cleaned = rawValue.replace(/[^\d.]/g, '')
    const parts = cleaned.split('.')
    const normalized =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned
    setAmountInput(normalized)
  }

  function handleSubmit() {
    if (!hasInput) {
      toast.error('Please enter or select a deposit amount.')
      return
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount < selectedMethod.min) {
      toast.error(
        `Minimum deposit is ${selectedMethod.currencySymbol} ${selectedMethod.min.toLocaleString('en-US')}.`,
      )
      return
    }
    if (parsedAmount > selectedMethod.max) {
      toast.error(
        `Maximum deposit is ${selectedMethod.currencySymbol} ${selectedMethod.max.toLocaleString('en-US')}.`,
      )
      return
    }

    toast.success(
      `Deposit request for ${selectedMethod.currencySymbol} ${formatPresetNumber(parsedAmount)} via ${selectedMethod.label} created (demo mode).`,
    )
  }

  return (
    <div className="deposit-page">
      <div className="deposit-mobile-bar">
        <button
          type="button"
          className="deposit-icon-btn"
          aria-label="Go back to Home"
          onClick={() => onNavigate(ROUTES.HOME)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>

        <h1 className="deposit-mobile-title">Deposit</h1>

        <div className="deposit-header-actions">
          <button
            type="button"
            className="deposit-icon-btn"
            aria-label="Customer support"
            onClick={() => onNavigate(ROUTES.SUPPORT)}
          >
            <SupportIcon width={18} height={18} />
          </button>
          <button
            type="button"
            className="deposit-icon-btn"
            aria-label="Deposit records"
            onClick={handleOpenHistory}
          >
            <RecordsIcon width={18} height={18} />
          </button>
        </div>
      </div>

      <div className="deposit-desktop-head">
        <h1 className="deposit-desktop-title">Deposit</h1>
        <div className="deposit-header-actions">
          <Button variant="secondary" onClick={() => onNavigate(ROUTES.SUPPORT)}>
            <SupportIcon width={16} height={16} />
            Support
          </Button>
          <Button variant="secondary" onClick={handleOpenHistory}>
            <RecordsIcon width={16} height={16} />
            Records
          </Button>
        </div>
      </div>

      <section className="deposit-top-card" aria-label="Balance and deposit type">
        <div className="deposit-balance-row">
          <span>Balance</span>
          <span className="deposit-balance-value">0.00</span>
          <button
            type="button"
            className={cn(
              'deposit-refresh-btn',
              isRefreshing && 'deposit-refresh-btn--spinning',
            )}
            aria-label="Refresh balance"
            onClick={handleRefreshBalance}
          >
            <RefreshIcon width={14} height={14} />
          </button>
        </div>

        <div className="deposit-tabs" role="tablist" aria-label="Deposit channel">
          {DEPOSIT_TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={cn('deposit-tab', isActive && 'deposit-tab--active')}
                onClick={() => handleTabChange(tab.id)}
              >
                {tab.id === 'online' ? (
                  <DeviceIcon width={18} height={18} />
                ) : (
                  <BlockchainIcon width={18} height={18} />
                )}
                <span>{tab.label}</span>
                <span className="deposit-bonus-badge">
                  <GiftIcon width={10} height={10} />
                  {tab.badge}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="deposit-grid">
        <section className="deposit-card" aria-label="Payment method and amount">
          <h2 className="deposit-section-title">Payment method</h2>

          <div className="deposit-methods-grid">
            {methods.map((method) => {
              const isSelected = method.id === selectedMethod.id
              return (
                <button
                  key={method.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={cn(
                    'deposit-method-card',
                    isSelected && 'deposit-method-card--selected',
                  )}
                  onClick={() => setSelectedMethodId(method.id)}
                >
                  <DepositMethodBadge iconKey={method.iconKey} />
                  <span className="deposit-method-label">{method.label}</span>
                  {method.badge ? (
                    <span className="deposit-bonus-badge deposit-bonus-badge--inline">
                      <GiftIcon width={10} height={10} />
                      {method.badge}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>

          <h2 className="deposit-section-title">Deposit amount</h2>

          <div
            className={cn(
              'deposit-amount-field',
              showRangeError && 'deposit-amount-field--error',
            )}
          >
            <span className="deposit-currency-prefix">
              {selectedMethod.currencySymbol}
            </span>
            <input
              type="text"
              inputMode="decimal"
              className="deposit-amount-input"
              aria-label="Deposit amount"
              placeholder={`Min ${selectedMethod.min.toLocaleString('en-US')}~Max ${selectedMethod.max.toLocaleString('en-US')}`}
              value={amountInput}
              onChange={(event) => handleAmountChange(event.target.value)}
            />
            {hasInput ? (
              <button
                type="button"
                className="deposit-clear-btn"
                aria-label="Clear amount"
                onClick={() => setAmountInput('')}
              >
                <CloseIcon width={12} height={12} />
              </button>
            ) : null}
          </div>

          <div className="deposit-presets-grid" aria-label="Quick amount presets">
            {presets.map((preset) => {
              const isActive =
                hasInput && Number(amountInput) === preset.amount
              return (
                <button
                  key={preset.amount}
                  type="button"
                  className={cn(
                    'deposit-preset-btn',
                    isActive && 'deposit-preset-btn--active',
                  )}
                  onClick={() => setAmountInput(String(preset.amount))}
                >
                  <span className="deposit-preset-amount">
                    {formatPresetNumber(preset.amount)}
                  </span>
                  <span className="deposit-preset-bonus">
                    +{formatBonusNumber(preset.bonus)}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="deposit-card" aria-label="Deposit promotions">
          <div className="deposit-promo-card">
            <div className="deposit-promo-head">
              <span className="deposit-promo-title">
                <span className="deposit-promo-gift" aria-hidden="true">
                  <GiftIcon width={14} height={14} filled />
                </span>
                <span>Deposit promotion</span>
              </span>
              <span className="deposit-timer" aria-label="Promotion countdown">
                <span>LT</span>
                <span>{formatCountdown(remainingSeconds)}</span>
              </span>
            </div>

            <div className="deposit-promo-divider">
              Automatically participated in the following activities
            </div>

            <div className="deposit-promo-list">
              {visiblePromotions.map((promo) => {
                const currentAmount = Number.isFinite(parsedAmount)
                  ? parsedAmount
                  : 0
                const eligible =
                  activeTab === 'online' && currentAmount >= promo.minAmount
                const remaining = Math.max(0, promo.minAmount - currentAmount)

                return (
                  <div
                    key={promo.id}
                    className={cn(
                      'deposit-promo-item',
                      eligible && 'deposit-promo-item--eligible',
                    )}
                  >
                    {eligible ? (
                      <span className="deposit-promo-eligible-pill">
                        Eligible
                      </span>
                    ) : promo.highlightRemaining ? (
                      <span className="deposit-promo-remaining">
                        Deposit again {remaining.toLocaleString('en-US')} to receive
                      </span>
                    ) : null}

                    <span className="deposit-promo-item-left">
                      <GiftIcon width={18} height={18} />
                      <span>{promo.rewardLabel}</span>
                    </span>
                    <span className="deposit-promo-item-right">
                      {promo.conditionLabel}
                    </span>
                  </div>
                )
              })}
            </div>

            {DEPOSIT_PROMOTIONS.length > 3 ? (
              <button
                type="button"
                className="deposit-expand-btn"
                aria-expanded={isPromosExpanded}
                onClick={() => setIsPromosExpanded((prev) => !prev)}
              >
                <span>{isPromosExpanded ? 'Collapse' : 'Expand'}</span>
                <ChevronRightIcon
                  width={14}
                  height={14}
                  className={cn(
                    'deposit-expand-chevron',
                    isPromosExpanded && 'deposit-expand-chevron--open',
                  )}
                />
              </button>
            ) : null}
          </div>

          <p className="deposit-reminder">
            Reminder: If the recharge is unsuccessful, please choose another
            channel.
          </p>

          <div className="deposit-cta-desktop">
            <div className="deposit-summary-rows">
              <div className="deposit-summary-row">
                <span>Selected channel</span>
                <strong>{selectedMethod.label}</strong>
              </div>
              <div className="deposit-summary-row">
                <span>Deposit amount</span>
                <strong>
                  {isAmountValid
                    ? `${selectedMethod.currencySymbol} ${formatPresetNumber(parsedAmount)}`
                    : '—'}
                </strong>
              </div>
              <div className="deposit-summary-row">
                <span>Estimated +3% bonus</span>
                <strong>
                  {isAmountValid
                    ? `+${selectedMethod.currencySymbol} ${formatBonusNumber(matchedPreset ? matchedPreset.bonus : extraCashback)}`
                    : '—'}
                </strong>
              </div>
            </div>

            <Button
              className={cn(
                'deposit-submit-btn',
                !isAmountValid && 'deposit-submit-btn--muted',
              )}
              onClick={handleSubmit}
            >
              Deposit Now
            </Button>
          </div>
        </section>
      </div>

      <div className="deposit-cta-bar">
        <Button
          className={cn(
            'deposit-submit-btn',
            !isAmountValid && 'deposit-submit-btn--muted',
          )}
          onClick={handleSubmit}
        >
          Deposit Now
        </Button>
      </div>
    </div>
  )
}
