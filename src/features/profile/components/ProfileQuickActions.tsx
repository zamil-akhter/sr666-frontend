import type { ComponentType } from 'react'
import {
  FundIcon,
  PiggyBankIcon,
  WalletIcon,
  WithdrawIcon,
} from '@/components/ui'
import type { IconProps } from '@/components/ui'
import { cn } from '@/utils'
import { PROFILE_QUICK_ACTIONS } from '../constants/profile.data'
import type {
  ProfileQuickAction,
  ProfileQuickActionId,
} from '../types/profile.types'

const QUICK_ACTION_ICONS: Record<ProfileQuickActionId, ComponentType<IconProps>> = {
  withdraw: WithdrawIcon,
  deposit: WalletIcon,
  interest: PiggyBankIcon,
  fund: FundIcon,
}

export interface ProfileQuickActionsProps {
  onSelect: (action: ProfileQuickAction) => void
}

/**
 * Four-column financial quick action grid on the profile page.
 */
export function ProfileQuickActions({ onSelect }: ProfileQuickActionsProps) {
  return (
    <section className="profile-card" aria-label="Quick actions">
      <div className="profile-quick-actions">
        {PROFILE_QUICK_ACTIONS.map((action) => {
          const Icon = QUICK_ACTION_ICONS[action.id]
          return (
            <button
              key={action.id}
              type="button"
              className="profile-quick-btn"
              onClick={() => onSelect(action)}
            >
              <span className="profile-quick-icon-wrap">
                <Icon width={22} height={22} />
                {action.badge ? (
                  <span
                    className={cn(
                      'profile-quick-badge',
                      action.badgeTone === 'danger'
                        ? 'profile-quick-badge--danger'
                        : 'profile-quick-badge--primary',
                    )}
                  >
                    {action.badge}
                  </span>
                ) : null}
              </span>
              <span>{action.label}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
