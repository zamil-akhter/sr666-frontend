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
  LogoutIcon,
  ManageCardIcon,
  MoonIcon,
  ProfileEditIcon,
  RecordsIcon,
  ShieldCheckIcon,
} from '@/components/ui'
import type { IconProps } from '@/components/ui'
import { useTheme } from '@/hooks'
import type { ThemePreference, ThemeSchedule } from '@/hooks'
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
  logout: LogoutIcon,
}

function formatThemeLabel(
  preference: ThemePreference,
  schedule: ThemeSchedule,
): string {
  switch (preference) {
    case 'light':
      return 'Day'
    case 'dark':
      return 'Night'
    case 'scheduled':
      return `${schedule.start}-${schedule.end}`
    default:
      return 'System'
  }
}

export interface ProfileMenuProps {
  title: string
  showTitle?: boolean
  items: readonly ProfileMenuItem[]
  onSelect: (item: ProfileMenuItem) => void
}

/**
 * Grouped list of profile navigation rows.
 */
export function ProfileMenu({
  title,
  showTitle = false,
  items,
  onSelect,
}: ProfileMenuProps) {
  const { preference, schedule } = useTheme()
  const headingId = `profile-menu-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  return (
    <section
      className="profile-card"
      aria-labelledby={showTitle ? headingId : undefined}
      aria-label={showTitle ? undefined : title}
    >
      {showTitle ? (
        <h2 id={headingId} className="profile-section-heading">
          {title}
        </h2>
      ) : null}
      <div className="profile-menu-list">
        {items.map((item) => {
          const Icon = MENU_ICONS[item.id]
          const displaySubtitle =
            item.id === 'night-mode'
              ? formatThemeLabel(preference, schedule)
              : item.subtitle

          const isLogoutRow = item.id === 'logout'

          return (
            <button
              key={item.id}
              type="button"
              className={cn(
                'profile-menu-row',
                isLogoutRow && 'profile-menu-row--danger',
              )}
              onClick={() => onSelect(item)}
            >
              <span className="profile-menu-left">
                <span
                  className={cn(
                    'profile-menu-icon',
                    isLogoutRow && 'profile-menu-icon--danger',
                  )}
                >
                  <Icon width={20} height={20} />
                  {item.hasDot ? (
                    <span className="profile-menu-dot" aria-hidden="true" />
                  ) : null}
                </span>
                <span
                  className={cn(
                    'profile-menu-label',
                    isLogoutRow && 'profile-menu-label--danger',
                  )}
                >
                  {item.label}
                </span>
              </span>

              <span className="profile-menu-right">
                {displaySubtitle ? (
                  <span
                    className={cn(
                      'profile-menu-subtitle',
                      item.highlight && 'profile-menu-subtitle--highlight',
                    )}
                  >
                    {displaySubtitle}
                  </span>
                ) : null}

                {item.rewardBadge ? (
                  <span className="profile-reward-pill">
                    <GiftIcon width={12} height={12} />
                    {item.rewardBadge}
                  </span>
                ) : null}

                <ChevronRightIcon
                  width={18}
                  height={18}
                  className="profile-menu-chevron"
                />
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
