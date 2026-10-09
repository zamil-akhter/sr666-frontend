import type { ComponentType } from 'react'
import {
  ChevronRightIcon,
  DeviceIcon,
  FaqIcon,
  FeedbackIcon,
  FindUsIcon,
  GiftIcon,
  GlobeIcon,
  InviteIcon,
  ManageCardIcon,
  MoonIcon,
  ProfileEditIcon,
  RecordsIcon,
  ShieldCheckIcon,
} from '@/components/ui'
import type { IconProps } from '@/components/ui'
import { useTheme } from '@/hooks'
import { cn } from '@/utils'
import type {
  ProfileMenuItem,
  ProfileMenuItemId,
} from '../types/profile.types'

const MENU_ICONS: Record<ProfileMenuItemId, ComponentType<IconProps>> = {
  records: RecordsIcon,
  'manage-withdrawal': ManageCardIcon,
  invite: InviteIcon,
  profile: ProfileEditIcon,
  security: ShieldCheckIcon,
  'find-us': FindUsIcon,
  language: GlobeIcon,
  faq: FaqIcon,
  feedback: FeedbackIcon,
  'login-device': DeviceIcon,
  'night-mode': MoonIcon,
}

export interface ProfileMenuProps {
  title: string
  items: readonly ProfileMenuItem[]
  onSelect: (item: ProfileMenuItem) => void
}

/**
 * Grouped list of profile navigation rows and the interactive Night mode switch.
 */
export function ProfileMenu({ title, items, onSelect }: ProfileMenuProps) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <section className="profile-card" aria-label={title}>
      <div className="profile-menu-list">
        {items.map((item) => {
          const Icon = MENU_ICONS[item.id]
          const isThemeRow = item.id === 'night-mode'

          return (
            <button
              key={item.id}
              type="button"
              className="profile-menu-row"
              role={isThemeRow ? 'switch' : undefined}
              aria-checked={isThemeRow ? isDark : undefined}
              onClick={() => {
                if (isThemeRow) {
                  toggleTheme()
                  return
                }
                onSelect(item)
              }}
            >
              <span className="profile-menu-left">
                <span className="profile-menu-icon">
                  <Icon width={20} height={20} />
                  {item.hasDot ? (
                    <span className="profile-menu-dot" aria-hidden="true" />
                  ) : null}
                </span>
                <span className="profile-menu-label">{item.label}</span>
              </span>

              <span className="profile-menu-right">
                {item.subtitle ? (
                  <span
                    className={cn(
                      'profile-menu-subtitle',
                      item.highlight && 'profile-menu-subtitle--highlight',
                    )}
                  >
                    {item.subtitle}
                  </span>
                ) : null}

                {item.rewardBadge ? (
                  <span className="profile-reward-pill">
                    <GiftIcon width={12} height={12} />
                    {item.rewardBadge}
                  </span>
                ) : null}

                {isThemeRow ? (
                  <span
                    className={cn(
                      'profile-switch',
                      isDark && 'profile-switch--checked',
                    )}
                    aria-hidden="true"
                  >
                    <span className="profile-switch-thumb" />
                  </span>
                ) : (
                  <ChevronRightIcon
                    width={18}
                    height={18}
                    className="profile-menu-chevron"
                  />
                )}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
