import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { THEME_PREFERENCE, useAuth } from '@/features/auth'
import { hasWithdrawalPasswordSet } from '@/features/withdrawal'
import { withdrawalPasswordApi } from '../api/withdrawalPassword.api'
import type { BackendThemePreference } from '@/features/auth'
import { useTheme } from '@/hooks'
import type {
  ThemePreference,
  ThemeRevealOrigin,
  ThemeSchedule,
} from '@/hooks'
import {
  PROFILE_ACCOUNT_ITEMS,
  PROFILE_REWARD_ITEMS,
  PROFILE_SESSION_ITEMS,
  PROFILE_SUPPORT_ITEMS,
} from '../constants/profile.data'
import type {
  ProfileMenuItem,
  ProfileQuickAction,
} from '../types/profile.types'
import { FindUsModal } from './FindUsModal'
import { LogoutConfirmModal } from './LogoutConfirmModal'
import { NightModeModal } from './NightModeModal'
import { ProfileHeader } from './ProfileHeader'
import { ProfileMenu } from './ProfileMenu'
import { ProfileQuickActions } from './ProfileQuickActions'
import './Profile.css'

export interface ProfileViewProps {
  onNavigate: (path: AppRoutePath) => void
}

function toBackendTheme(preference: ThemePreference): BackendThemePreference {
  switch (preference) {
    case 'light':
      return THEME_PREFERENCE.LIGHT
    case 'dark':
      return THEME_PREFERENCE.DARK
    case 'scheduled':
      return THEME_PREFERENCE.SCHEDULED
    case 'system':
    default:
      return THEME_PREFERENCE.SYSTEM
  }
}

function fromBackendTheme(preference: BackendThemePreference): ThemePreference {
  switch (preference) {
    case THEME_PREFERENCE.LIGHT:
      return 'light'
    case THEME_PREFERENCE.DARK:
      return 'dark'
    case THEME_PREFERENCE.SCHEDULED:
      return 'scheduled'
    case THEME_PREFERENCE.SYSTEM:
    default:
      return 'system'
  }
}

/**
 * Responsive profile overview matching the mobile layout and adapting to a two-column desktop view.
 */
export function ProfileView({ onNavigate }: ProfileViewProps) {
  const {
    user,
    isAuthenticated,
    accessToken,
    refreshUser,
    updateUser,
    logout,
    sessionNotice,
    clearSessionNotice,
  } = useAuth()
  const { preference, schedule, setPreference } = useTheme()
  const [isNightModalOpen, setIsNightModalOpen] = useState(false)
  const [isFindUsModalOpen, setIsFindUsModalOpen] = useState(false)
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)

  useEffect(() => {
    if (!accessToken) return
    refreshUser()
      .then((backendUser) => {
        if (backendUser?.themePreference) {
          setPreference(
            fromBackendTheme(backendUser.themePreference),
            backendUser.themeSchedule,
          )
        }
      })
      .catch(() => {
        // Ignore transient network errors here; 401/deleted users auto-logout inside AuthProvider.
      })
  }, [accessToken, refreshUser, setPreference])

  useEffect(() => {
    if (!sessionNotice) return
    toast.error(sessionNotice)
    clearSessionNotice()
  }, [sessionNotice, clearSessionNotice])

  const visibleSessionItems = isAuthenticated
    ? PROFILE_SESSION_ITEMS
    : PROFILE_SESSION_ITEMS.filter((item) => item.id !== 'logout')

  async function openManageWithdrawal() {
    let isSet = hasWithdrawalPasswordSet(user?.id)

    if (accessToken) {
      try {
        const res = await withdrawalPasswordApi.getStatus(accessToken)
        if (res.data) {
          isSet = Boolean(res.data.isWithdrawalPasswordSet)
          try {
            const key = `sr666-security-state:${user?.id ?? 'guest'}`
            const raw = window.localStorage.getItem(key)
            const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
            window.localStorage.setItem(
              key,
              JSON.stringify({ ...parsed, withdrawalPasswordSet: isSet }),
            )
          } catch {
            // Ignore storage errors.
          }
        }
      } catch {
        // Fall back to cached local status on transient network error.
      }
    }

    if (!isSet) {
      window.history.pushState(
        null,
        '',
        `${ROUTES.WITHDRAWAL_PASSWORD}?next=receiving-account`,
      )
      onNavigate(ROUTES.WITHDRAWAL_PASSWORD)
      return
    }
    window.history.pushState(
      null,
      '',
      `${ROUTES.WITHDRAWAL}?tab=receiving-account`,
    )
    onNavigate(ROUTES.WITHDRAWAL)
  }

  function handleQuickAction(action: ProfileQuickAction) {
    if (action.id === 'withdraw') {
      void openManageWithdrawal()
      return
    }
    if (action.id === 'interest') {
      window.history.pushState(null, '', `${ROUTES.PROMO}?tab=interest`)
      onNavigate(ROUTES.PROMO)
      return
    }
    if (action.id === 'fund') {
      window.history.pushState(null, '', `${ROUTES.PROMO}?tab=fund`)
      onNavigate(ROUTES.PROMO)
      return
    }
    if (action.targetRoute) {
      onNavigate(action.targetRoute)
      return
    }
    toast.info(`${action.label} module is coming soon.`)
  }

  function handleMenuSelect(item: ProfileMenuItem) {
    if (item.id === 'manage-withdrawal') {
      void openManageWithdrawal()
      return
    }
    if (item.id === 'night-mode') {
      setIsNightModalOpen(true)
      return
    }
    if (item.id === 'find-us') {
      setIsFindUsModalOpen(true)
      return
    }
    if (item.id === 'logout') {
      setIsLogoutModalOpen(true)
      return
    }
    if (item.id === 'feedback') {
      window.history.pushState(null, '', `${ROUTES.SUPPORT}?tab=feedback`)
      onNavigate(ROUTES.SUPPORT)
      return
    }
    if (item.targetRoute) {
      onNavigate(item.targetRoute)
      return
    }
    toast.info(`${item.label} section is coming soon.`)
  }

  async function handleConfirmNightMode(
    nextPreference: ThemePreference,
    nextSchedule: ThemeSchedule,
    origin: ThemeRevealOrigin,
  ) {
    setPreference(nextPreference, nextSchedule, origin, () => {
      setIsNightModalOpen(false)
    })

    if (!accessToken) return

    try {
      await updateUser({
        themePreference: toBackendTheme(nextPreference),
        themeSchedule: nextSchedule,
      })
      toast.success('Theme preference saved.')
    } catch {
      toast.error('Could not sync theme preference with server.')
    }
  }

  return (
    <div className="profile-page">
      <div className="profile-mobile-bar">
        <button
          type="button"
          className="brand-home-btn"
          aria-label="Go to SR666 Home"
          onClick={() => onNavigate(ROUTES.HOME)}
        >
          SR666
        </button>
      </div>

      <ProfileHeader onNavigate={onNavigate} />

      <div className="profile-grid">
        <div className="profile-primary-col">
          <ProfileQuickActions onSelect={handleQuickAction} />
          <ProfileMenu
            title="Account records"
            items={PROFILE_ACCOUNT_ITEMS}
            onSelect={handleMenuSelect}
          />
        </div>

        <div className="profile-secondary-col">
          <ProfileMenu
            title="Rewards & account"
            showTitle
            items={PROFILE_REWARD_ITEMS}
            onSelect={handleMenuSelect}
          />
          <ProfileMenu
            title="Support & tools"
            showTitle
            items={PROFILE_SUPPORT_ITEMS}
            onSelect={handleMenuSelect}
          />
          <ProfileMenu
            title="Device & session"
            showTitle
            items={visibleSessionItems}
            onSelect={handleMenuSelect}
          />
        </div>
      </div>

      {isNightModalOpen ? (
        <NightModeModal
          initialPreference={preference}
          initialSchedule={schedule}
          onClose={() => setIsNightModalOpen(false)}
          onConfirm={handleConfirmNightMode}
        />
      ) : null}

      {isFindUsModalOpen ? (
        <FindUsModal onClose={() => setIsFindUsModalOpen(false)} />
      ) : null}

      {isLogoutModalOpen ? (
        <LogoutConfirmModal
          onCancel={() => setIsLogoutModalOpen(false)}
          onConfirm={() => {
            setIsLogoutModalOpen(false)
            logout()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      ) : null}
    </div>
  )
}
