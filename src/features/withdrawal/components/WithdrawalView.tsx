import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { toast } from 'react-toastify'
import {
  BlockchainIcon,
  Button,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  GiftIcon,
  ManageCardIcon,
  RefreshIcon,
  SupportIcon,
  WalletIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { cn } from '@/utils'
import {
  RECEIVING_METHOD_OPTIONS,
  STATIC_WITHDRAWAL_HISTORY,
  WITHDRAWAL_DATE_OPTIONS,
  WITHDRAWAL_MAX_ACCOUNTS,
  WITHDRAWAL_STATUS_FILTERS,
  WITHDRAWAL_TABS,
} from '../constants/withdrawal.data'
import type {
  LinkedReceivingAccount,
  ReceivingMethodOption,
  WithdrawalChannelId,
  WithdrawalDateFilter,
  WithdrawalTabId,
} from '../types/withdrawal.types'
import './Withdrawal.css'

export interface WithdrawalViewProps {
  onNavigate: (path: AppRoutePath) => void
}

function getInitialTab(): WithdrawalTabId {
  if (typeof window === 'undefined') return 'receiving-account'
  const requested = new URLSearchParams(window.location.search).get('tab')
  const matched = WITHDRAWAL_TABS.find((tab) => tab.id === requested)
  return matched ? matched.id : 'receiving-account'
}

function formatMoney(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function matchesDateRange(
  itemRange: Exclude<WithdrawalDateFilter, 'all'>,
  selected: WithdrawalDateFilter,
): boolean {
  if (selected === 'today') return false
  if (selected === 'yesterday') return itemRange === 'yesterday'
  if (selected === '7d') return itemRange === 'yesterday' || itemRange === '7d'
  return true
}

function MethodIconBadge({ kind }: { kind: ReceivingMethodOption['iconKind'] }) {
  if (kind === 'no-wallet') {
    return (
      <span className="wd-method-badge wd-method-badge--nowallet" aria-hidden="true">
        NO
      </span>
    )
  }
  if (kind === 'easypaisa') {
    return (
      <span className="wd-method-badge wd-method-badge--easypaisa" aria-hidden="true">
        EP
      </span>
    )
  }
  if (kind === 'jazzcash') {
    return (
      <span className="wd-method-badge wd-method-badge--jazzcash" aria-hidden="true">
        JC
      </span>
    )
  }
  if (kind === 'crypto') {
    return (
      <span className="wd-method-badge wd-method-badge--crypto" aria-hidden="true">
        <BlockchainIcon width={18} height={18} />
      </span>
    )
  }
  return (
    <span className="wd-method-badge wd-method-badge--bank" aria-hidden="true">
      <ManageCardIcon width={18} height={18} />
    </span>
  )
}

/**
 * Three-tab Manage Withdrawal screen:
 * Request withdrawal | Receiving account (default) | Withdrawal Records.
 * Uses static placeholder data ready for backend API integration.
 */
export function WithdrawalView({ onNavigate }: WithdrawalViewProps) {
  const [activeTab, setActiveTab] = useState<WithdrawalTabId>(getInitialTab)
  const [channel, setChannel] = useState<WithdrawalChannelId>('no-wallet')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const [linkedAccounts, setLinkedAccounts] = useState<LinkedReceivingAccount[]>([])
  const [addingMethod, setAddingMethod] = useState<ReceivingMethodOption | null>(null)
  const [accountName, setAccountName] = useState('')
  const [accountValue, setAccountValue] = useState('')

  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [dateFilter, setDateFilter] = useState<WithdrawalDateFilter>('today')
  const [statusFilter, setStatusFilter] = useState('all')

  function switchTab(nextTab: WithdrawalTabId) {
    setActiveTab(nextTab)
    const nextUrl =
      nextTab === 'receiving-account'
        ? ROUTES.WITHDRAWAL
        : `${ROUTES.WITHDRAWAL}?tab=${nextTab}`
    window.history.replaceState(null, '', nextUrl)
  }

  function handleRefresh(message: string) {
    setIsRefreshing(true)
    toast.info(message)
    window.setTimeout(() => setIsRefreshing(false), 600)
  }

  function openAddModal(method: ReceivingMethodOption) {
    setAddingMethod(method)
    setAccountName('')
    setAccountValue('')
  }

  function handleAddAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!addingMethod) return
    const trimmedName = accountName.trim()
    const trimmedVal = accountValue.trim()
    if (trimmedName.length < 2) {
      toast.error('Please enter a valid account holder name.')
      return
    }
    if (trimmedVal.length < 5) {
      toast.error(`Please enter a valid ${addingMethod.accountLabel.toLowerCase()}.`)
      return
    }
    if (linkedAccounts.length >= WITHDRAWAL_MAX_ACCOUNTS) {
      toast.error(`You can link up to ${WITHDRAWAL_MAX_ACCOUNTS} receiving accounts.`)
      return
    }

    const entry: LinkedReceivingAccount = {
      id: `${addingMethod.id}-${Date.now()}`,
      methodId: addingMethod.id,
      label: addingMethod.title === 'Not yet Linked' ? 'NO Wallet' : addingMethod.title,
      accountName: trimmedName,
      accountValue: trimmedVal,
    }
    setLinkedAccounts((prev) => [entry, ...prev])
    setAddingMethod(null)
    toast.success(`${entry.label} added (demo mode).`)
  }

  const filteredRecords = useMemo(() => {
    return STATIC_WITHDRAWAL_HISTORY.filter((row) => {
      if (!matchesDateRange(row.dateRange, dateFilter)) return false
      if (statusFilter !== 'all' && row.status !== statusFilter) return false
      return true
    })
  }, [dateFilter, statusFilter])

  const totalWithdrawal = useMemo(
    () => filteredRecords.reduce((sum, row) => sum + row.amount, 0),
    [filteredRecords],
  )

  return (
    <div className="wd-page">
      {/* Top header & 3-tab bar */}
      <div className="wd-header-shell">
        <button
          type="button"
          className="wd-icon-btn wd-back-btn"
          aria-label="Go back to Profile"
          onClick={() => onNavigate(ROUTES.PROFILE)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>

        <div className="wd-tabs" role="tablist" aria-label="Manage Withdrawal tabs">
          {WITHDRAWAL_TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={cn('wd-tab', isActive && 'wd-tab--active')}
                onClick={() => switchTab(tab.id)}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className="wd-icon-btn wd-support-btn"
          aria-label="Open Support"
          title="Support"
          onClick={() => onNavigate(ROUTES.SUPPORT)}
        >
          <SupportIcon width={18} height={18} />
        </button>
      </div>

      <div className="wd-desktop-head">
        <div>
          <h1 className="wd-desktop-title">Manage Withdrawal</h1>
          <p className="wd-desktop-sub">
            Request payouts, manage linked receiving accounts, and track withdrawal history.
          </p>
        </div>
      </div>

      {/* TAB 1: REQUEST WITHDRAWAL */}
      {activeTab === 'request' ? (
        <div className="wd-section">
          <div className="wd-balance-card">
            <span className="wd-balance-label">Balance</span>
            <strong className="wd-balance-val">0.00</strong>
            <button
              type="button"
              className={cn('wd-refresh-btn', isRefreshing && 'wd-spin')}
              aria-label="Refresh balance"
              onClick={() => handleRefresh('Balance refreshed (demo mode).')}
            >
              <RefreshIcon width={15} height={15} />
            </button>
          </div>

          <div className="wd-channel-grid" role="tablist" aria-label="Withdrawal method type">
            <button
              type="button"
              role="tab"
              aria-selected={channel === 'no-wallet'}
              className={cn(
                'wd-channel-pill',
                channel === 'no-wallet' && 'wd-channel-pill--active',
              )}
              onClick={() => setChannel('no-wallet')}
            >
              <span className="wd-mini-no" aria-hidden="true">
                NO
              </span>
              <span>Wallet</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={channel === 'normal'}
              className={cn(
                'wd-channel-pill',
                channel === 'normal' && 'wd-channel-pill--active',
              )}
              onClick={() => setChannel('normal')}
            >
              Normal withdrawal
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={channel === 'crypto'}
              className={cn(
                'wd-channel-pill',
                channel === 'crypto' && 'wd-channel-pill--active',
              )}
              onClick={() => setChannel('crypto')}
            >
              Convert to crypto
            </button>
          </div>

          {channel === 'no-wallet' ? (
            <section className="wd-nowallet-panel" aria-label="Not Only Wallet actions">
              <div className="wd-dual-grid">
                <div className="wd-dual-card">
                  <p className="wd-dual-label">Already have an account</p>
                  <Button
                    variant="secondary"
                    className="wd-dual-btn"
                    onClick={() => switchTab('receiving-account')}
                  >
                    Link Now
                  </Button>
                </div>

                <div className="wd-dual-card">
                  <p className="wd-dual-label">New to NO Wallet</p>
                  <Button
                    className="wd-dual-btn"
                    onClick={() =>
                      toast.info('NO Wallet registration will open soon (demo mode).')
                    }
                  >
                    Register now
                  </Button>
                </div>
              </div>

              <p className="wd-promo-copy">
                Use Not Only Wallet: earn points, win big prizes, up to{' '}
                <strong>777,777.00 PKR</strong>
              </p>
            </section>
          ) : (
            <section className="wd-form-card" aria-label="Withdrawal request form">
              <div className="wd-form-row">
                <span className="wd-form-label">Receiving account</span>
                {linkedAccounts.length > 0 ? (
                  <select className="wd-select" aria-label="Select receiving account">
                    {linkedAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.label} — {acc.accountValue}
                      </option>
                    ))}
                  </select>
                ) : (
                  <button
                    type="button"
                    className="wd-link-prompt"
                    onClick={() => switchTab('receiving-account')}
                  >
                    <WalletIcon width={16} height={16} />
                    <span>Add a receiving account first</span>
                    <ChevronRightIcon width={16} height={16} />
                  </button>
                )}
              </div>

              <div className="wd-form-row">
                <label htmlFor="wd-amount-input" className="wd-form-label">
                  {channel === 'crypto' ? 'Convert amount (PKR to USDT)' : 'Withdrawal amount'}
                </label>
                <div className="wd-amount-box">
                  <span className="wd-currency">Rs</span>
                  <input
                    id="wd-amount-input"
                    type="number"
                    inputMode="decimal"
                    className="wd-amount-input"
                    placeholder="Min 200 ~ Max 50,000"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="wd-preset-row">
                {[500, 1000, 3000, 5000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    className="wd-preset-btn"
                    onClick={() => setWithdrawAmount(String(amt))}
                  >
                    {amt.toLocaleString('en-US')}
                  </button>
                ))}
              </div>

              <Button
                className="wd-submit-btn"
                onClick={() => {
                  const num = Number(withdrawAmount)
                  if (!num || num < 200) {
                    toast.error('Minimum withdrawal amount is Rs 200.')
                    return
                  }
                  toast.success(
                    `Withdrawal request for Rs ${formatMoney(num)} submitted (demo mode).`,
                  )
                }}
              >
                {channel === 'crypto' ? 'Convert & Withdraw' : 'Withdraw Now'}
              </Button>
            </section>
          )}
        </div>
      ) : null}

      {/* TAB 2: RECEIVING ACCOUNT (DEFAULT LANDING) */}
      {activeTab === 'receiving-account' ? (
        <div className="wd-section">
          <div className="wd-count-banner">
            <span className="wd-count-label">
              Receiving account{' '}
              <span className="wd-count-num">
                ({linkedAccounts.length}/{WITHDRAWAL_MAX_ACCOUNTS})
              </span>
            </span>
            <button
              type="button"
              className={cn('wd-refresh-btn', isRefreshing && 'wd-spin')}
              aria-label="Refresh linked accounts"
              onClick={() => handleRefresh('Receiving accounts refreshed (demo mode).')}
            >
              <RefreshIcon width={15} height={15} />
            </button>
          </div>

          {linkedAccounts.length > 0 ? (
            <section className="wd-linked-group" aria-label="Linked accounts">
              {linkedAccounts.map((acc) => (
                <div key={acc.id} className="wd-linked-card">
                  <div>
                    <p className="wd-linked-title">{acc.label}</p>
                    <p className="wd-linked-meta">
                      {acc.accountName} · {acc.accountValue}
                    </p>
                  </div>
                  <span className="wd-status-pill wd-status-pill--success">Linked</span>
                </div>
              ))}
            </section>
          ) : null}

          <section className="wd-methods-panel" aria-label="Available receiving methods">
            <div className="wd-methods-list">
              {RECEIVING_METHOD_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={cn(
                    'wd-method-row',
                    option.id === 'no-wallet' && 'wd-method-row--muted',
                  )}
                  onClick={() => openAddModal(option)}
                >
                  {option.offerBadge ? (
                    <span className="wd-offer-badge">
                      <GiftIcon width={11} height={11} />
                      <span>{option.offerBadge}</span>
                    </span>
                  ) : null}

                  <MethodIconBadge kind={option.iconKind} />

                  <div className="wd-method-body">
                    <span className="wd-method-title">{option.title}</span>
                    {option.notePrefix ? (
                      <span className="wd-method-note">
                        {option.notePrefix}
                        <strong>{option.noteHighlight}</strong>)
                      </span>
                    ) : null}
                  </div>

                  <span className="wd-method-action">
                    <span>{option.actionLabel}</span>
                    <ChevronRightIcon width={16} height={16} />
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 3: WITHDRAWAL RECORDS */}
      {activeTab === 'records' ? (
        <div className="wd-section">
          <div className="wd-records-toolbar">
            <div className="wd-filter-group">
              <select
                className="wd-filter-pill"
                aria-label="Date range"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as WithdrawalDateFilter)}
              >
                {WITHDRAWAL_DATE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                className="wd-filter-pill"
                aria-label="Withdrawal status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {WITHDRAWAL_STATUS_FILTERS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="wd-total-block">
              <span className="wd-total-label">Total Withdrawal</span>
              <div className="wd-total-row">
                <strong>Rs {formatMoney(totalWithdrawal)}</strong>
                <button
                  type="button"
                  className={cn('wd-refresh-btn', isRefreshing && 'wd-spin')}
                  aria-label="Refresh withdrawal records"
                  onClick={() => handleRefresh('Withdrawal records refreshed (demo mode).')}
                >
                  <RefreshIcon width={14} height={14} />
                </button>
              </div>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="wd-empty">
              <svg
                width={82}
                height={82}
                viewBox="0 0 80 80"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="wd-empty-svg"
              >
                <path d="M16 36l10-16h28l10 16v24a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V36z" />
                <path d="M16 36h16l4 7h8l4-7h16" />
                <path d="M35 20l26-10-10 22-6-7-10-5z" opacity={0.65} />
                <path d="M29 29c3-3 7-3 10-1" strokeDasharray="3 3" opacity={0.55} />
              </svg>
              <p className="wd-empty-text">
                {dateFilter === 'today' ? (
                  <>
                    Today No Records, but{' '}
                    <button
                      type="button"
                      className="wd-read-more-btn"
                      onClick={() => {
                        setDateFilter('all')
                        toast.info('Showing sample withdrawal history (demo mode).')
                      }}
                    >
                      Read More
                    </button>
                  </>
                ) : (
                  'No matching withdrawal records found.'
                )}
              </p>
            </div>
          ) : (
            <div className="wd-history-grid">
              {filteredRecords.map((item) => (
                <article key={item.id} className="wd-history-card">
                  <div className="wd-history-head">
                    <div>
                      <span className="wd-method-chip">
                        {item.method} · {item.accountMask}
                      </span>
                      <h3 className="wd-history-title">{item.orderId}</h3>
                    </div>
                    <strong className="wd-history-amount">
                      Rs {formatMoney(item.amount)}
                    </strong>
                  </div>
                  <div className="wd-history-foot">
                    <span className="wd-history-time">{item.timestamp}</span>
                    <span
                      className={cn(
                        'wd-status-pill',
                        item.status === 'success' && 'wd-status-pill--success',
                        item.status === 'processing' && 'wd-status-pill--warning',
                        item.status === 'rejected' && 'wd-status-pill--danger',
                      )}
                    >
                      {item.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Add / Link Receiving Account Modal */}
      {addingMethod ? (
        <div
          className="wd-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Add ${addingMethod.title}`}
          onClick={() => setAddingMethod(null)}
        >
          <form
            className="wd-modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddAccount}
          >
            <div className="wd-modal-head">
              <div className="wd-modal-title-row">
                <MethodIconBadge kind={addingMethod.iconKind} />
                <h3>
                  {addingMethod.title === 'Not yet Linked'
                    ? 'Link NO Wallet'
                    : `Add ${addingMethod.title}`}
                </h3>
              </div>
              <button
                type="button"
                className="wd-icon-btn"
                aria-label="Close modal"
                onClick={() => setAddingMethod(null)}
              >
                <CloseIcon width={16} height={16} />
              </button>
            </div>

            <div className="wd-modal-body">
              <div className="wd-form-row">
                <label htmlFor="wd-holder-name" className="wd-form-label">
                  Account Holder Name
                </label>
                <input
                  id="wd-holder-name"
                  type="text"
                  className="wd-input"
                  placeholder="Enter full name"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                />
              </div>

              <div className="wd-form-row">
                <label htmlFor="wd-account-val" className="wd-form-label">
                  {addingMethod.accountLabel}
                </label>
                <input
                  id="wd-account-val"
                  type="text"
                  className="wd-input"
                  placeholder={addingMethod.placeholderAccount}
                  value={accountValue}
                  onChange={(e) => setAccountValue(e.target.value)}
                />
              </div>
            </div>

            <div className="wd-modal-foot">
              <Button variant="secondary" onClick={() => setAddingMethod(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Account</Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}
