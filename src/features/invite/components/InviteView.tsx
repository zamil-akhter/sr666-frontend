import { useState } from 'react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  CrownIcon,
  WithdrawIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { cn, copyToClipboard } from '@/utils'
import {
  INVITE_BONUS_CARDS,
  INVITE_TABS,
  INVITE_TICKER_ROW_1,
  INVITE_TICKER_ROW_2,
  REFERRAL_CODE,
} from '../constants/invite.data'
import type { InviteTabId } from '../types/invite.types'
import { InviteShareCard } from './InviteShareCard'
import { InviteSubTabs } from './InviteSubTabs'
import './Invite.css'

export interface InviteViewProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Responsive Invite & Referral dashboard screen.
 */
export function InviteView({ onNavigate }: InviteViewProps) {
  const [activeTab, setActiveTab] = useState<InviteTabId>('home')
  const [notice, setNotice] = useState<string | null>(null)

  async function handleCopyCode() {
    const success = await copyToClipboard(REFERRAL_CODE)
    setNotice(
      success
        ? `Referral code "${REFERRAL_CODE}" copied.`
        : 'Could not copy referral code. Please try again.',
    )
  }

  return (
    <div className="invite-page">
      <div className="invite-mobile-bar">
        <button
          type="button"
          className="invite-back-btn"
          aria-label="Go back to Profile"
          onClick={() => onNavigate(ROUTES.PROFILE)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
        <h1 className="invite-mobile-title">Invite</h1>
      </div>

      <h1 className="invite-desktop-title">Invite</h1>

      <div className="invite-tabs" role="tablist" aria-label="Invite tabs">
        {INVITE_TABS.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={cn(
                'invite-tab',
                isActive && 'invite-tab--active',
              )}
              onClick={() => {
                setActiveTab(tab.id)
                setNotice(null)
              }}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {notice ? (
        <div className="invite-notice" role="status">
          {notice}
        </div>
      ) : null}

      {activeTab === 'home' ? (
        <>
          <div className="invite-tickers" aria-label="Recent agent commissions">
            <div className="invite-ticker-row">
              <div className="invite-ticker-track">
                {[...INVITE_TICKER_ROW_1, ...INVITE_TICKER_ROW_1].map(
                  (item, index) => (
                    <span key={`${item.id}-${index}`} className="invite-pill">
                      <CrownIcon
                        width={13}
                        height={13}
                        filled
                        style={{ color: 'var(--color-primary)' }}
                      />
                      <span>
                        Agent ID: <strong>{item.agentId}</strong>
                      </span>
                      <span>
                        Commission earned today:{' '}
                        <span className="invite-pill-amount">
                          {item.amount}
                        </span>
                      </span>
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="invite-ticker-row">
              <div className="invite-ticker-track invite-ticker-track--slow">
                {[...INVITE_TICKER_ROW_2, ...INVITE_TICKER_ROW_2].map(
                  (item, index) => (
                    <span key={`${item.id}-${index}`} className="invite-pill">
                      <CrownIcon
                        width={13}
                        height={13}
                        filled
                        style={{ color: 'var(--color-primary)' }}
                      />
                      <span>
                        Agent ID: <strong>{item.agentId}</strong>
                      </span>
                      <span>
                        Commission earned today:{' '}
                        <span className="invite-pill-amount">
                          {item.amount}
                        </span>
                      </span>
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>

          <div className="invite-bonus-strip">
            {INVITE_BONUS_CARDS.map((card) => (
              <article
                key={card.id}
                className="invite-bonus-card"
                style={{ background: card.gradient }}
              >
                <h2 className="invite-bonus-title">{card.label}</h2>
                <p className="invite-bonus-desc">{card.description}</p>
                <span className="invite-bonus-reward">{card.reward}</span>
              </article>
            ))}
          </div>

          <section className="invite-card" aria-label="Audit and settlement summary">
            <div className="invite-summary-grid">
              <div className="invite-code-block">
                <span className="invite-meta-label">Referral Code</span>
                <span className="invite-code-row">
                  <span>{REFERRAL_CODE}</span>
                  <button
                    type="button"
                    className="invite-copy-btn"
                    aria-label="Copy referral code"
                    onClick={() => void handleCopyCode()}
                  >
                    <CopyIcon width={14} height={14} />
                  </button>
                </span>
                <span className="invite-range-pill">Infinite range</span>
              </div>

              <div className="invite-meta-col">
                <div>
                  <span className="invite-meta-label">Number of audits</span>
                  <span className="invite-meta-value">0.00</span>
                </div>
                <div>
                  <span className="invite-meta-label">Settlement cycle</span>
                  <span className="invite-meta-value">Daily settlement</span>
                </div>
              </div>
            </div>
          </section>

          <InviteShareCard onNotify={setNotice} />

          <button
            type="button"
            className="invite-rate-cta"
            onClick={() => {
              setActiveTab('commission')
              setNotice(null)
            }}
          >
            <span className="invite-rate-left">
              <WithdrawIcon width={20} height={20} />
              <span>Commission Rate</span>
            </span>
            <ChevronRightIcon width={20} height={20} />
          </button>
        </>
      ) : (
        <InviteSubTabs activeTab={activeTab} onNotify={setNotice} />
      )}
    </div>
  )
}
