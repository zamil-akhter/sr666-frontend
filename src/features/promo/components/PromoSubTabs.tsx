import { useState } from 'react'
import { Button, WheelIcon } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { cn } from '@/utils'
import {
  FUND_PLANS,
  PROMO_MISSIONS,
  REWARD_HISTORY,
  UNCLAIMED_REWARDS,
  VIP_TIERS,
} from '../constants/promo.data'
import type { PromoTabId } from '../types/promo.types'

export interface PromoSubTabProps {
  activeTab: Exclude<PromoTabId, 'event'>
  onNavigate: (path: AppRoutePath) => void
  onNotify: (message: string) => void
}

/**
 * Renders Mission, VIP, Unclaimed, Interest, History, Fund, and Spins views.
 */
export function PromoSubTabs({
  activeTab,
  onNavigate,
  onNotify,
}: PromoSubTabProps) {
  const [claimedIds, setClaimedIds] = useState<Record<string, boolean>>({})
  const [spinsLeft, setSpinsLeft] = useState(3)
  const [isSpinning, setIsSpinning] = useState(false)

  function handleClaim(id: string, label: string) {
    setClaimedIds((prev) => ({ ...prev, [id]: true }))
    onNotify(`Claimed ${label} (demo mode).`)
  }

  function handleSpin() {
    if (isSpinning || spinsLeft <= 0) return
    setIsSpinning(true)
    setSpinsLeft((prev) => prev - 1)
    window.setTimeout(() => {
      setIsSpinning(false)
      onNotify('You won Rs 25 bonus spin reward (demo mode).')
    }, 900)
  }

  if (activeTab === 'mission') {
    return (
      <section className="promo-panel" aria-label="Missions">
        <div className="promo-panel-head">
          <h2 className="promo-panel-title">Daily Missions</h2>
        </div>
        <div className="promo-panel-list">
          {PROMO_MISSIONS.map((mission) => {
            const isClaimed = Boolean(claimedIds[mission.id])
            const isComplete = mission.progress >= mission.target
            return (
              <div key={mission.id} className="promo-list-row">
                <div className="promo-row-info">
                  <h3 className="promo-row-title">{mission.title}</h3>
                  <p className="promo-row-sub">{mission.description}</p>
                  <span className="promo-row-reward">
                    Reward: {mission.reward} ({mission.progress}/{mission.target})
                  </span>
                </div>
                <Button
                  className="promo-row-action"
                  variant={isComplete && !isClaimed ? 'primary' : 'secondary'}
                  disabled={isClaimed}
                  onClick={() =>
                    isComplete
                      ? handleClaim(mission.id, mission.title)
                      : onNavigate(ROUTES.DEPOSIT)
                  }
                >
                  {isClaimed ? 'Claimed' : isComplete ? 'Claim' : 'Go'}
                </Button>
              </div>
            )
          })}
        </div>
      </section>
    )
  }

  if (activeTab === 'vip') {
    return (
      <section className="promo-panel" aria-label="VIP tiers">
        <div className="promo-hero-box">
          <h2 className="promo-panel-title">VIP Club</h2>
          <div className="promo-stat-grid">
            <div className="promo-stat-card">
              <span className="promo-stat-label">Current Level</span>
              <span className="promo-stat-value">VIP 0</span>
            </div>
            <div className="promo-stat-card">
              <span className="promo-stat-label">Next Upgrade</span>
              <span className="promo-stat-value">Rs 1,000</span>
            </div>
          </div>
        </div>
        <div className="promo-panel-list">
          {VIP_TIERS.map((tier) => (
            <div key={tier.level} className="promo-list-row">
              <div className="promo-row-info">
                <h3 className="promo-row-title">{tier.level}</h3>
                <p className="promo-row-sub">
                  Turnover requirement: {tier.requirement}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="promo-row-reward">Upgrade {tier.upgradeBonus}</div>
                <div className="promo-row-sub">Weekly {tier.weeklyBonus}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  if (activeTab === 'unclaimed') {
    return (
      <section className="promo-panel" aria-label="Unclaimed rewards">
        <div className="promo-panel-head">
          <h2 className="promo-panel-title">Unclaimed Rewards</h2>
        </div>
        <div className="promo-panel-list">
          {UNCLAIMED_REWARDS.map((reward) => {
            const isClaimed = Boolean(claimedIds[reward.id])
            return (
              <div key={reward.id} className="promo-list-row">
                <div className="promo-row-info">
                  <h3 className="promo-row-title">{reward.title}</h3>
                  <p className="promo-row-sub">
                    {reward.source} &middot; {reward.expiresIn}
                  </p>
                  <span className="promo-row-reward">{reward.amount}</span>
                </div>
                <Button
                  className="promo-row-action"
                  disabled={isClaimed}
                  onClick={() => handleClaim(reward.id, reward.amount)}
                >
                  {isClaimed ? 'Claimed' : 'Claim'}
                </Button>
              </div>
            )
          })}
        </div>
      </section>
    )
  }

  if (activeTab === 'interest') {
    return (
      <section className="promo-panel" aria-label="Interest vault">
        <div className="promo-hero-box">
          <h2 className="promo-panel-title">Interest Vault (200%)</h2>
          <p className="promo-row-sub">
            Keep eligible balance inside your vault to earn automatic daily
            interest rewards.
          </p>
          <div className="promo-stat-grid">
            <div className="promo-stat-card">
              <span className="promo-stat-label">Vault Balance</span>
              <span className="promo-stat-value">Rs 0.00</span>
            </div>
            <div className="promo-stat-card">
              <span className="promo-stat-label">Total Earned</span>
              <span className="promo-stat-value">Rs 0.00</span>
            </div>
          </div>
          <Button onClick={() => onNavigate(ROUTES.DEPOSIT)}>
            Deposit to Earn
          </Button>
        </div>
      </section>
    )
  }

  if (activeTab === 'history') {
    return (
      <section className="promo-panel" aria-label="Reward history">
        <div className="promo-panel-head">
          <h2 className="promo-panel-title">Reward History</h2>
        </div>
        <div className="promo-panel-list">
          {REWARD_HISTORY.map((entry) => (
            <div key={entry.id} className="promo-list-row">
              <div className="promo-row-info">
                <h3 className="promo-row-title">{entry.title}</h3>
                <p className="promo-row-sub">{entry.date}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="promo-row-reward">{entry.amount}</div>
                <div className="promo-row-sub">{entry.status}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  if (activeTab === 'fund') {
    return (
      <section className="promo-panel" aria-label="Growth funds">
        <div className="promo-panel-head">
          <h2 className="promo-panel-title">Growth Fund Plans (50%)</h2>
        </div>
        <div className="promo-panel-list">
          {FUND_PLANS.map((plan) => (
            <div key={plan.id} className="promo-list-row">
              <div className="promo-row-info">
                <h3 className="promo-row-title">{plan.title}</h3>
                <p className="promo-row-sub">
                  Duration: {plan.duration} &middot; Min: {plan.minAmount}
                </p>
                <span className="promo-row-reward">Return: {plan.rate}</span>
              </div>
              <Button
                className="promo-row-action"
                onClick={() => onNavigate(ROUTES.DEPOSIT)}
              >
                Join
              </Button>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="promo-panel" aria-label="Lucky spins">
      <div className="promo-spin-box">
        <h2 className="promo-panel-title">Lucky Spins</h2>
        <div
          className={cn(
            'promo-spin-circle',
            isSpinning && 'promo-spin-circle--active',
          )}
        >
          <WheelIcon width={52} height={52} />
        </div>
        <p className="promo-row-sub">
          Spins remaining today: <strong>{spinsLeft}</strong>
        </p>
        <Button disabled={isSpinning || spinsLeft <= 0} onClick={handleSpin}>
          {isSpinning ? 'Spinning...' : spinsLeft > 0 ? 'Spin Now' : 'No Spins Left'}
        </Button>
      </div>
    </section>
  )
}
