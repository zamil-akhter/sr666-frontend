import { Button } from '@/components/ui'
import { copyToClipboard } from '@/utils'
import {
  COMMISSION_TIERS,
  INVITE_SHARE_TEMPLATES,
} from '../constants/invite.data'
import type { InviteTabId } from '../types/invite.types'

export interface InviteSubTabsProps {
  activeTab: Exclude<InviteTabId, 'home'>
  onNotify: (message: string) => void
}

/**
 * Displays secondary Invite tabs: Promotion Sharing, My Data, Performance, and Commission.
 */
export function InviteSubTabs({ activeTab, onNotify }: InviteSubTabsProps) {
  async function copyTemplate(text: string) {
    const success = await copyToClipboard(text)
    onNotify(
      success
        ? 'Invite message copied to clipboard.'
        : 'Could not copy invite message. Please try again.',
    )
  }

  if (activeTab === 'sharing') {
    return (
      <section className="invite-card" aria-label="Promotion sharing templates">
        <h2 className="invite-section-title">Ready-to-Share Messages</h2>
        <div className="invite-panel-list" style={{ gap: '0.75rem' }}>
          {INVITE_SHARE_TEMPLATES.map((tpl) => (
            <div key={tpl.id} className="invite-template-card">
              <strong style={{ fontSize: '0.9rem' }}>{tpl.title}</strong>
              <p className="invite-template-text">{tpl.text}</p>
              <div>
                <Button
                  variant="secondary"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                  onClick={() => void copyTemplate(tpl.text)}
                >
                  Copy Message
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  if (activeTab === 'data') {
    return (
      <section className="invite-card" aria-label="Referral data">
        <h2 className="invite-section-title">My Referral Data</h2>
        <div className="invite-stats-grid">
          <div className="invite-stat-box">
            <span className="invite-meta-label">Total Invites</span>
            <span className="invite-stat-value">0</span>
          </div>
          <div className="invite-stat-box">
            <span className="invite-meta-label">Active Members</span>
            <span className="invite-stat-value">0</span>
          </div>
          <div className="invite-stat-box">
            <span className="invite-meta-label">Today&apos;s Deposit</span>
            <span className="invite-stat-value">Rs 0</span>
          </div>
          <div className="invite-stat-box">
            <span className="invite-meta-label">Total Bonus</span>
            <span className="invite-stat-value">Rs 0</span>
          </div>
        </div>
      </section>
    )
  }

  if (activeTab === 'performance') {
    return (
      <section className="invite-card" aria-label="Performance metrics">
        <h2 className="invite-section-title">Performance Summary</h2>
        <div className="invite-panel-list">
          <div className="invite-row">
            <span className="invite-meta-label">Today&apos;s Performance</span>
            <span className="invite-meta-value">Rs 0.00</span>
          </div>
          <div className="invite-row">
            <span className="invite-meta-label">Direct Team Volume</span>
            <span className="invite-meta-value">Rs 0.00</span>
          </div>
          <div className="invite-row">
            <span className="invite-meta-label">Settlement Cycle</span>
            <span className="invite-meta-value">Daily settlement</span>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="invite-card" aria-label="Commission rates">
      <h2 className="invite-section-title">Commission Rate Tiers</h2>
      <div className="invite-panel-list">
        {COMMISSION_TIERS.map((tier) => (
          <div key={tier.level} className="invite-row">
            <div>
              <div className="invite-meta-value">{tier.level}</div>
              <div className="invite-meta-label">
                Valid performance: {tier.validPerformance}
              </div>
            </div>
            <span
              className="invite-stat-value"
              style={{ marginTop: 0, fontSize: '1.1rem' }}
            >
              {tier.rate}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
