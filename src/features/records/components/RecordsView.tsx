import { useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import {
  Button,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  GridIcon,
  RefreshIcon,
  SearchIcon,
  SupportIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { cn } from '@/utils'
import {
  BET_GAME_OPTIONS,
  BET_PLATFORM_OPTIONS,
  BET_TYPE_OPTIONS,
  DATE_RANGE_OPTIONS,
  DEPOSIT_STATUS_OPTIONS,
  RECORDS_TABS,
  STATEMENT_CHANGE_OPTIONS,
  STATEMENT_SUBCATEGORY_OPTIONS,
  STATIC_BET_RECORDS,
  STATIC_DEPOSIT_RECORDS,
  STATIC_PLATFORM_BALANCES,
  STATIC_REPORT_ROWS,
  STATIC_STATEMENT_RECORDS,
  STATIC_WITHDRAWAL_RECORDS,
  WITHDRAWAL_STATUS_OPTIONS,
} from '../constants/records.data'
import type { DateRangeFilter, RecordsTabId } from '../types/records.types'
import './Records.css'

export interface RecordsViewProps {
  onNavigate: (path: AppRoutePath) => void
}

function getInitialTab(): RecordsTabId {
  if (typeof window === 'undefined') return 'statement'
  const requested = new URLSearchParams(window.location.search).get('tab')
  const matched = RECORDS_TABS.find((tab) => tab.id === requested)
  return matched ? matched.id : 'statement'
}

function matchesDateRange(
  itemRange: Exclude<DateRangeFilter, 'all'>,
  selected: DateRangeFilter,
): boolean {
  if (selected === 'today') return false
  if (selected === 'yesterday') return itemRange === 'yesterday'
  if (selected === '7d') return itemRange === 'yesterday' || itemRange === '7d'
  return true
}

function formatMoney(value: number, showSign = false): string {
  const abs = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  if (value < 0) return `-${abs}`
  if (showSign && value > 0) return `+${abs}`
  return abs
}

function EmptyRecordsBox({
  label,
  onReadMore,
}: {
  label: string
  onReadMore?: () => void
}) {
  return (
    <div className="rec-empty">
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
        className="rec-empty-svg"
      >
        <path d="M16 36l10-16h28l10 16v24a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V36z" />
        <path d="M16 36h16l4 7h8l4-7h16" />
        <path d="M35 20l26-10-10 22-6-7-10-5z" opacity={0.65} />
        <path d="M29 29c3-3 7-3 10-1" strokeDasharray="3 3" opacity={0.55} />
      </svg>
      <p className="rec-empty-text">
        <span>{label}</span>
        {onReadMore ? (
          <>
            {', '}
            <button
              type="button"
              className="rec-read-more-btn"
              onClick={onReadMore}
            >
              Read More
            </button>
          </>
        ) : null}
      </p>
    </div>
  )
}

/**
 * Six-tab My Records hub (Statement, Bet Record, Report, Retrieve Balance,
 * Deposit Records, Withdrawal Records) powered by static placeholder data
 * ready for backend API integration.
 */
export function RecordsView({ onNavigate }: RecordsViewProps) {
  const [activeTab, setActiveTab] = useState<RecordsTabId>(getInitialTab)
  const [dateRange, setDateRange] = useState<DateRangeFilter>('today')
  const [changeType, setChangeType] = useState('all')
  const [subcategory, setSubcategory] = useState('all')

  const [betType, setBetType] = useState('all')
  const [betPlatform, setBetPlatform] = useState('all')
  const [betGame, setBetGame] = useState('all')
  const [betStatusFilter, setBetStatusFilter] = useState<'all' | 'settled' | 'pending'>('all')
  const [isMoreOpen, setIsMoreOpen] = useState(false)

  const [reportSortDesc, setReportSortDesc] = useState(true)
  const [platformSearch, setPlatformSearch] = useState('')
  const [depositStatus, setDepositStatus] = useState('all')
  const [withdrawalStatus, setWithdrawalStatus] = useState('all')
  const [isRefreshing, setIsRefreshing] = useState(false)

  function switchTab(nextTab: RecordsTabId) {
    setActiveTab(nextTab)
    const url =
      nextTab === 'statement'
        ? ROUTES.RECORDS
        : `${ROUTES.RECORDS}?tab=${nextTab}`
    window.history.replaceState(null, '', url)
  }

  function handleRefresh(message: string) {
    setIsRefreshing(true)
    toast.info(message)
    window.setTimeout(() => setIsRefreshing(false), 600)
  }

  function handleReadMore() {
    setDateRange('all')
    toast.info('Showing all sample records (demo mode).')
  }

  const filteredStatements = useMemo(() => {
    return STATIC_STATEMENT_RECORDS.filter((row) => {
      if (!matchesDateRange(row.dateRange, dateRange)) return false
      if (changeType !== 'all' && row.changeType !== changeType) return false
      if (subcategory !== 'all' && row.subcategory !== subcategory) return false
      return true
    })
  }, [dateRange, changeType, subcategory])

  const statementTotals = useMemo(() => {
    return filteredStatements.reduce(
      (acc, row) => {
        if (row.changeType === 'deposit') acc.deposits += row.amount
        if (row.changeType === 'withdrawal') acc.withdrawals += Math.abs(row.amount)
        if (row.changeType === 'bonus') acc.bonus += row.amount
        return acc
      },
      { deposits: 0, withdrawals: 0, bonus: 0 },
    )
  }, [filteredStatements])

  const filteredBets = useMemo(() => {
    return STATIC_BET_RECORDS.filter((row) => {
      if (!matchesDateRange(row.dateRange, dateRange)) return false
      if (betType !== 'all' && row.gameType !== betType) return false
      if (betPlatform !== 'all' && row.platform !== betPlatform) return false
      if (betGame !== 'all' && row.gameName !== betGame) return false
      if (betStatusFilter !== 'all' && row.status !== betStatusFilter) return false
      return true
    })
  }, [dateRange, betType, betPlatform, betGame, betStatusFilter])

  const filteredReports = useMemo(() => {
    const rows = STATIC_REPORT_ROWS.filter((row) =>
      matchesDateRange(row.dateRange, dateRange),
    )
    return [...rows].sort((a, b) =>
      reportSortDesc ? b.winLoss - a.winLoss : a.winLoss - b.winLoss,
    )
  }, [dateRange, reportSortDesc])

  const reportSummary = useMemo(() => {
    return filteredReports.reduce(
      (acc, row) => {
        acc.totalWl += row.winLoss
        acc.totalBet += row.totalBet
        acc.validBets += row.validBet
        acc.betCount += row.betCount
        return acc
      },
      { totalWl: 0, totalBet: 0, validBets: 0, betCount: 0 },
    )
  }, [filteredReports])

  const filteredPlatforms = useMemo(() => {
    const q = platformSearch.trim().toLowerCase()
    if (!q) return STATIC_PLATFORM_BALANCES
    return STATIC_PLATFORM_BALANCES.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    )
  }, [platformSearch])

  const filteredDeposits = useMemo(() => {
    return STATIC_DEPOSIT_RECORDS.filter((row) => {
      if (!matchesDateRange(row.dateRange, dateRange)) return false
      if (depositStatus !== 'all' && row.status !== depositStatus) return false
      return true
    })
  }, [dateRange, depositStatus])

  const filteredWithdrawals = useMemo(() => {
    return STATIC_WITHDRAWAL_RECORDS.filter((row) => {
      if (!matchesDateRange(row.dateRange, dateRange)) return false
      if (withdrawalStatus !== 'all' && row.status !== withdrawalStatus) return false
      return true
    })
  }, [dateRange, withdrawalStatus])

  const totalWithdrawalAmount = useMemo(
    () => filteredWithdrawals.reduce((sum, row) => sum + row.amount, 0),
    [filteredWithdrawals],
  )

  return (
    <div className={cn('rec-page', activeTab === 'statement' && 'rec-page--with-footer')}>
      {/* Top navigation & 6-tab bar */}
      <div className="rec-header-shell">
        <button
          type="button"
          className="rec-back-btn"
          aria-label="Go back to Profile"
          onClick={() => onNavigate(ROUTES.PROFILE)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>

        <div className="rec-tabs" role="tablist" aria-label="My Records tabs">
          {RECORDS_TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={cn('rec-tab', isActive && 'rec-tab--active')}
                onClick={() => switchTab(tab.id)}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="rec-desktop-heading">
        <h1 className="rec-desktop-title">My Records</h1>
        <p className="rec-desktop-sub">
          Track statements, bet records, reports, balance recovery, deposits, and withdrawals.
        </p>
      </div>

      {/* TAB 1: STATEMENT */}
      {activeTab === 'statement' ? (
        <div className="rec-section">
          <section className="rec-hero-card" aria-label="Current balance and recovery">
            <div className="rec-hero-top">
              <div className="rec-balance-block">
                <span className="rec-balance-label">Current Balance</span>
                <div className="rec-balance-row">
                  <strong className="rec-balance-val">0.00</strong>
                  <button
                    type="button"
                    className={cn('rec-refresh-btn', isRefreshing && 'rec-spin')}
                    aria-label="Refresh balance"
                    onClick={() => handleRefresh('Balance refreshed (demo mode).')}
                  >
                    <RefreshIcon width={15} height={15} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="rec-recover-link"
                onClick={() => switchTab('retrieve-balance')}
              >
                <span>Recover lost balance</span>
                <ChevronRightIcon width={16} height={16} />
              </button>
            </div>

            <div className="rec-info-note">
              <SupportIcon width={16} height={16} className="rec-info-icon" />
              <p>
                If your balance is lost when entering or leaving the game, you can
                restore it through the self-service balance recovery function.
              </p>
            </div>
          </section>

          <div className="rec-filter-bar">
            <select
              className="rec-filter-pill"
              aria-label="Date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
            >
              {DATE_RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              className="rec-filter-pill"
              aria-label="Account change type"
              value={changeType}
              onChange={(e) => setChangeType(e.target.value)}
            >
              {STATEMENT_CHANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              className="rec-filter-pill"
              aria-label="Subcategory"
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
            >
              {STATEMENT_SUBCATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {filteredStatements.length === 0 ? (
            <EmptyRecordsBox
              label={dateRange === 'today' ? 'Today No Records, but' : 'No matching records'}
              onReadMore={dateRange === 'today' ? handleReadMore : undefined}
            />
          ) : (
            <div className="rec-cards-grid">
              {filteredStatements.map((row) => (
                <article key={row.id} className="rec-record-card">
                  <div className="rec-record-head">
                    <div>
                      <span className="rec-chip">{row.subcategory}</span>
                      <h3 className="rec-record-title">{row.title}</h3>
                    </div>
                    <strong
                      className={cn(
                        'rec-amount',
                        row.amount > 0 ? 'rec-amount--pos' : 'rec-amount--neg',
                      )}
                    >
                      {formatMoney(row.amount, true)}
                    </strong>
                  </div>
                  <div className="rec-record-meta">
                    <span>Ref: {row.referenceId}</span>
                    <span>Balance: {formatMoney(row.balanceAfter)}</span>
                  </div>
                  <span className="rec-record-time">{row.timestamp}</span>
                </article>
              ))}
            </div>
          )}

          <div className="rec-statement-summary">
            <div className="rec-sum-item">
              <span className="rec-sum-label">Total Deposits</span>
              <strong className="rec-sum-val rec-amount--pos">
                {formatMoney(statementTotals.deposits)}
              </strong>
            </div>
            <div className="rec-sum-item">
              <span className="rec-sum-label">Total Withdrawal</span>
              <strong className="rec-sum-val rec-amount--neg">
                {formatMoney(statementTotals.withdrawals)}
              </strong>
            </div>
            <div className="rec-sum-item">
              <span className="rec-sum-label">Total platform bonus</span>
              <strong className="rec-sum-val rec-amount--bonus">
                {formatMoney(statementTotals.bonus)}
              </strong>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 2: BET RECORD */}
      {activeTab === 'bet-record' ? (
        <div className="rec-section">
          <div className="rec-filter-bar rec-filter-bar--between">
            <div className="rec-filter-scroll">
              <select
                className="rec-filter-pill"
                aria-label="Date range"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
              >
                {DATE_RANGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                className="rec-filter-pill"
                aria-label="Game type"
                value={betType}
                onChange={(e) => setBetType(e.target.value)}
              >
                {BET_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                className="rec-filter-pill"
                aria-label="Platform"
                value={betPlatform}
                onChange={(e) => setBetPlatform(e.target.value)}
              >
                {BET_PLATFORM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                className="rec-filter-pill"
                aria-label="Game name"
                value={betGame}
                onChange={(e) => setBetGame(e.target.value)}
              >
                {BET_GAME_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className={cn('rec-more-btn', betStatusFilter !== 'all' && 'rec-more-btn--active')}
              onClick={() => setIsMoreOpen(true)}
            >
              <GridIcon width={14} height={14} />
              <span>More</span>
            </button>
          </div>

          {filteredBets.length === 0 ? (
            <EmptyRecordsBox
              label={dateRange === 'today' ? 'Today No Records, but' : 'No matching bet records'}
              onReadMore={dateRange === 'today' ? handleReadMore : undefined}
            />
          ) : (
            <div className="rec-cards-grid">
              {filteredBets.map((bet) => (
                <article key={bet.id} className="rec-record-card">
                  <div className="rec-record-head">
                    <div>
                      <span className="rec-chip">{bet.platform}</span>
                      <h3 className="rec-record-title">{bet.gameName}</h3>
                    </div>
                    <strong
                      className={cn(
                        'rec-amount',
                        bet.winLoss >= 0 ? 'rec-amount--pos' : 'rec-amount--neg',
                      )}
                    >
                      {formatMoney(bet.winLoss, true)}
                    </strong>
                  </div>
                  <div className="rec-record-meta">
                    <span>Bet: {formatMoney(bet.betAmount)}</span>
                    <span>Valid: {formatMoney(bet.validBet)}</span>
                  </div>
                  <div className="rec-record-meta">
                    <span className="rec-record-time">{bet.timestamp}</span>
                    <span className="rec-status-pill rec-status-pill--success">
                      {bet.status === 'settled' ? 'Settled' : 'Pending'}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 3: REPORT */}
      {activeTab === 'report' ? (
        <div className="rec-section">
          <div className="rec-report-kpis">
            <div className="rec-kpi-card">
              <span className="rec-kpi-label">Total W/L</span>
              <strong
                className={cn(
                  'rec-kpi-val',
                  reportSummary.totalWl > 0
                    ? 'rec-amount--pos'
                    : reportSummary.totalWl < 0
                      ? 'rec-amount--neg'
                      : undefined,
                )}
              >
                {formatMoney(reportSummary.totalWl)}
              </strong>
            </div>
            <div className="rec-kpi-card">
              <span className="rec-kpi-label">Total bet</span>
              <strong className="rec-kpi-val">
                {formatMoney(reportSummary.totalBet)}
              </strong>
            </div>
            <div className="rec-kpi-card">
              <span className="rec-kpi-label">Total valid bets</span>
              <strong className="rec-kpi-val">
                {formatMoney(reportSummary.validBets)}
              </strong>
            </div>
            <div className="rec-kpi-card">
              <span className="rec-kpi-label">Total bet count</span>
              <strong className="rec-kpi-val">{reportSummary.betCount}</strong>
            </div>
          </div>

          <div className="rec-filter-bar rec-filter-bar--between">
            <select
              className="rec-filter-pill"
              aria-label="Date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
            >
              {DATE_RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="rec-sort-btn"
              onClick={() => setReportSortDesc((prev) => !prev)}
            >
              <span>W/L ranking</span>
              <span aria-hidden="true">{reportSortDesc ? '▼' : '▲'}</span>
            </button>
          </div>

          {filteredReports.length === 0 ? (
            <EmptyRecordsBox
              label={dateRange === 'today' ? 'Today No Records, but' : 'No report data'}
              onReadMore={dateRange === 'today' ? handleReadMore : undefined}
            />
          ) : (
            <div className="rec-cards-grid">
              {filteredReports.map((row) => (
                <article key={row.id} className="rec-record-card">
                  <div className="rec-record-head">
                    <div>
                      <span className="rec-chip">{row.gameType}</span>
                      <h3 className="rec-record-title">{row.platform}</h3>
                    </div>
                    <strong
                      className={cn(
                        'rec-amount',
                        row.winLoss >= 0 ? 'rec-amount--pos' : 'rec-amount--neg',
                      )}
                    >
                      {formatMoney(row.winLoss, true)}
                    </strong>
                  </div>
                  <div className="rec-record-meta">
                    <span>Bets: {row.betCount}</span>
                    <span>Total: {formatMoney(row.totalBet)}</span>
                    <span>Valid: {formatMoney(row.validBet)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 4: RETRIEVE BALANCE */}
      {activeTab === 'retrieve-balance' ? (
        <div className="rec-section">
          <section className="rec-hero-card" aria-label="Retrieve lost balance">
            <div className="rec-hero-top">
              <div className="rec-balance-block">
                <span className="rec-balance-label">Current Balance</span>
                <div className="rec-balance-row">
                  <strong className="rec-balance-val">0.00</strong>
                  <button
                    type="button"
                    className={cn('rec-refresh-btn', isRefreshing && 'rec-spin')}
                    aria-label="Refresh balance"
                    onClick={() => handleRefresh('Platform balances refreshed (demo mode).')}
                  >
                    <RefreshIcon width={15} height={15} />
                  </button>
                </div>
              </div>

              <Button
                className="rec-recover-all-btn"
                onClick={() =>
                  toast.info('No recoverable game balance found (demo mode).')
                }
              >
                Recover all
              </Button>
            </div>

            <p className="rec-recover-note">
              Only the whole-number portion of your balance can be recovered
              (amounts ≥1; decimal amounts are excluded). If you cannot recover
              it yourself, please{' '}
              <button
                type="button"
                className="rec-inline-link"
                onClick={() => onNavigate(ROUTES.SUPPORT)}
              >
                Customer Service
              </button>{' '}
              for assistance.
            </p>
          </section>

          <div className="rec-retrieve-bar">
            <div className="rec-all-tile" aria-label="All platforms">
              <GridIcon width={20} height={20} />
              <span>All</span>
            </div>

            <label className="rec-search-box">
              <input
                type="search"
                className="rec-search-input"
                placeholder="Platform Search"
                value={platformSearch}
                onChange={(e) => setPlatformSearch(e.target.value)}
              />
              <SearchIcon width={18} height={18} className="rec-search-icon" />
            </label>
          </div>

          {filteredPlatforms.length === 0 ? (
            <EmptyRecordsBox label="No matching platform found" />
          ) : (
            <div className="rec-cards-grid">
              {filteredPlatforms.map((platform) => (
                <div key={platform.id} className="rec-platform-card">
                  <div className="rec-platform-meta">
                    <h3 className="rec-record-title">{platform.name}</h3>
                    <span className="rec-chip">{platform.category}</span>
                  </div>
                  <div className="rec-platform-right">
                    <strong className="rec-amount">{formatMoney(platform.balance)}</strong>
                    <button
                      type="button"
                      className="rec-mini-recover-btn"
                      onClick={() =>
                        toast.info(`No balance to recover from ${platform.name} (demo mode).`)
                      }
                    >
                      Recover
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 5: DEPOSIT RECORDS */}
      {activeTab === 'deposit' ? (
        <div className="rec-section">
          <div className="rec-filter-bar">
            <select
              className="rec-filter-pill"
              aria-label="Date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
            >
              {DATE_RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              className="rec-filter-pill"
              aria-label="Deposit status"
              value={depositStatus}
              onChange={(e) => setDepositStatus(e.target.value)}
            >
              {DEPOSIT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {filteredDeposits.length === 0 ? (
            <EmptyRecordsBox
              label={dateRange === 'today' ? 'Today No Records, but' : 'No matching deposits'}
              onReadMore={dateRange === 'today' ? handleReadMore : undefined}
            />
          ) : (
            <div className="rec-cards-grid">
              {filteredDeposits.map((dep) => (
                <article key={dep.id} className="rec-record-card">
                  <div className="rec-record-head">
                    <div>
                      <span className="rec-chip">{dep.method}</span>
                      <h3 className="rec-record-title">{dep.orderId}</h3>
                    </div>
                    <strong className="rec-amount rec-amount--pos">
                      Rs {formatMoney(dep.amount)}
                    </strong>
                  </div>
                  <div className="rec-record-meta">
                    <span>Bonus: +{formatMoney(dep.bonus)}</span>
                    <span
                      className={cn(
                        'rec-status-pill',
                        dep.status === 'success' && 'rec-status-pill--success',
                        dep.status === 'pending' && 'rec-status-pill--warning',
                        dep.status === 'failed' && 'rec-status-pill--danger',
                      )}
                    >
                      {dep.status}
                    </span>
                  </div>
                  <span className="rec-record-time">{dep.timestamp}</span>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 6: WITHDRAWAL RECORDS */}
      {activeTab === 'withdrawal' ? (
        <div className="rec-section">
          <div className="rec-filter-bar rec-filter-bar--between">
            <div className="rec-filter-scroll">
              <select
                className="rec-filter-pill"
                aria-label="Date range"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
              >
                {DATE_RANGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                className="rec-filter-pill"
                aria-label="Withdrawal status"
                value={withdrawalStatus}
                onChange={(e) => setWithdrawalStatus(e.target.value)}
              >
                {WITHDRAWAL_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="rec-withdraw-total">
              <span className="rec-withdraw-total-label">Total Withdrawal</span>
              <div className="rec-withdraw-total-val">
                <strong>Rs {formatMoney(totalWithdrawalAmount)}</strong>
                <button
                  type="button"
                  className={cn('rec-refresh-btn', isRefreshing && 'rec-spin')}
                  aria-label="Refresh withdrawal total"
                  onClick={() => handleRefresh('Withdrawal summary refreshed (demo mode).')}
                >
                  <RefreshIcon width={14} height={14} />
                </button>
              </div>
            </div>
          </div>

          {filteredWithdrawals.length === 0 ? (
            <EmptyRecordsBox
              label={dateRange === 'today' ? 'Today No Records, but' : 'No matching withdrawals'}
              onReadMore={dateRange === 'today' ? handleReadMore : undefined}
            />
          ) : (
            <div className="rec-cards-grid">
              {filteredWithdrawals.map((wd) => (
                <article key={wd.id} className="rec-record-card">
                  <div className="rec-record-head">
                    <div>
                      <span className="rec-chip">
                        {wd.method} · {wd.accountMask}
                      </span>
                      <h3 className="rec-record-title">{wd.orderId}</h3>
                    </div>
                    <strong className="rec-amount rec-amount--neg">
                      Rs {formatMoney(wd.amount)}
                    </strong>
                  </div>
                  <div className="rec-record-meta">
                    <span className="rec-record-time">{wd.timestamp}</span>
                    <span
                      className={cn(
                        'rec-status-pill',
                        wd.status === 'success' && 'rec-status-pill--success',
                        wd.status === 'processing' && 'rec-status-pill--warning',
                        wd.status === 'rejected' && 'rec-status-pill--danger',
                      )}
                    >
                      {wd.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* More filters modal for Bet Record tab */}
      {isMoreOpen ? (
        <div
          className="rec-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="More bet record filters"
          onClick={() => setIsMoreOpen(false)}
        >
          <div className="rec-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="rec-modal-head">
              <h3>More Filters</h3>
              <button
                type="button"
                className="rec-modal-close"
                aria-label="Close filters"
                onClick={() => setIsMoreOpen(false)}
              >
                <CloseIcon width={16} height={16} />
              </button>
            </div>
            <div className="rec-modal-body">
              <span className="rec-kpi-label">Settlement status</span>
              <div className="rec-chip-row">
                {(['all', 'settled', 'pending'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={cn(
                      'rec-filter-chip',
                      betStatusFilter === status && 'rec-filter-chip--active',
                    )}
                    onClick={() => setBetStatusFilter(status)}
                  >
                    {status === 'all' ? 'All' : status === 'settled' ? 'Settled' : 'Pending'}
                  </button>
                ))}
              </div>
            </div>
            <div className="rec-modal-foot">
              <Button
                variant="secondary"
                onClick={() => {
                  setBetType('all')
                  setBetPlatform('all')
                  setBetGame('all')
                  setBetStatusFilter('all')
                  setDateRange('today')
                }}
              >
                Reset
              </Button>
              <Button onClick={() => setIsMoreOpen(false)}>Apply</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
