import { useEffect, useState } from 'react'
import { ChevronLeftIcon } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { useAuth } from '@/features/auth'
import { useTheme } from '@/hooks'
import type { ThemePreference, ThemeSchedule } from '@/hooks'
import {
  PROFILE_ACCOUNT_ITEMS,
  PROFILE_MENU_ITEMS,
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

/**
 * Responsive profile overview matching the mobile layout and adapting to a two-column desktop view.
 */
export function ProfileView({ onNavigate }: ProfileViewProps) {
  const { isAuthenticated, accessToken, refreshUser, logout, sessionNotice } =
    useAuth()
  const { preference, schedule, setPreference } = useTheme()
  const [notice, setNotice] = useState<string | null>(null)
  const [isNightModalOpen, setIsNightModalOpen] = useState(false)
  const [isFindUsModalOpen, setIsFindUsModalOpen] = useState(false)
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)

  useEffect(() => {
    if (!accessToken) return
    refreshUser().catch(() => {
      // Ignore transient network errors here; 401/deleted users auto-logout inside AuthProvider.
    })
  }, [accessToken, refreshUser])

  const visibleMenuItems = isAuthenticated
    ? PROFILE_MENU_ITEMS
    : PROFILE_MENU_ITEMS.filter((item) => item.id !== 'logout')

  function handleQuickAction(action: ProfileQuickAction) {
    if (action.targetRoute) {
      onNavigate(action.targetRoute)
      return
    }
    setNotice(`${action.label} module is coming soon.`)
  }

  function handleMenuSelect(item: ProfileMenuItem) {
    if (item.id === 'night-mode') {
      setNotice(null)
      setIsNightModalOpen(true)
      return
    }
    if (item.id === 'find-us') {
      setNotice(null)
      setIsFindUsModalOpen(true)
      return
    }
    if (item.id === 'logout') {
      setNotice(null)
      setIsLogoutModalOpen(true)
      return
    }
    if (item.targetRoute) {
      onNavigate(item.targetRoute)
      return
    }
    setNotice(`${item.label} section is coming soon.`)
  }

  function handleConfirmNightMode(
    nextPreference: ThemePreference,
    nextSchedule: ThemeSchedule,
  ) {
    setPreference(nextPreference, nextSchedule)
    setIsNightModalOpen(false)
  }

  return (
    <div className="profile-page">
      <div className="profile-mobile-bar">
        <button
          type="button"
          className="profile-back-btn"
          aria-label="Go back to Home"
          onClick={() => onNavigate(ROUTES.HOME)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
      </div>

      <ProfileHeader onNavigate={onNavigate} />

      {notice || sessionNotice ? (
        <div className="profile-feedback-banner" role="status">
          {notice ?? sessionNotice}
        </div>
      ) : null}

      <div className="profile-grid">
        <div className="profile-primary-col">
          <ProfileQuickActions onSelect={handleQuickAction} />
          <ProfileMenu
            title="Account records"
            items={PROFILE_ACCOUNT_ITEMS}
            onSelect={handleMenuSelect}
          />
        </div>

        <ProfileMenu
          title="Profile settings and menu"
          items={visibleMenuItems}
          onSelect={handleMenuSelect}
        />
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
