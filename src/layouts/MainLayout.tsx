import { useEffect, useState } from 'react'
import type { ComponentType, MouseEvent, ReactNode } from 'react'
import {
  DeferredSection,
  GiftIcon,
  HomeIcon,
  SupportIcon,
  UserIcon,
  WalletIcon,
} from '@/components/ui'
import type { IconProps } from '@/components/ui'
import { env } from '@/config/env'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { useAuth } from '@/features/auth'
import { messageCenterApi } from '@/features/support'
import { cn } from '@/utils'
import { AppFooter } from './AppFooter'
import './MainLayout.css'

interface NavItem {
  path: AppRoutePath
  label: string
  Icon: ComponentType<IconProps>
  badge?: string
}

const NAV_ITEMS: readonly NavItem[] = [
  { path: ROUTES.HOME, label: 'Home', Icon: HomeIcon },
  { path: ROUTES.PROMO, label: 'Promo', Icon: GiftIcon },
  { path: ROUTES.DEPOSIT, label: 'Deposit', Icon: WalletIcon, badge: '+3%' },
  { path: ROUTES.SUPPORT, label: 'Support', Icon: SupportIcon },
  { path: ROUTES.PROFILE, label: 'Profile', Icon: UserIcon },
] as const

export interface MainLayoutProps {
  children: ReactNode
  currentPath: AppRoutePath
  onNavigate: (path: AppRoutePath) => void
  /** Hides the top brand bar on small screens when the page renders its own mobile header. */
  hideMobileHeader?: boolean
}

/**
 * Default responsive shell layout.
 * Renders a top navigation bar on desktop and a fixed bottom navigation bar on mobile.
 */
export function MainLayout({
  children,
  currentPath,
  onNavigate,
  hideMobileHeader = false,
}: MainLayoutProps) {
  const { accessToken, isAuthenticated } = useAuth()
  const [unreadTotal, setUnreadTotal] = useState(0)

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      return
    }
    let cancelled = false
    messageCenterApi
      .getUnreadCount(accessToken)
      .then((res) => {
        if (cancelled || !res.data) return
        setUnreadTotal(res.data.total ?? 0)
      })
      .catch(() => {
        // Keep current dot state on transient network errors.
      })
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, accessToken, currentPath])

  useEffect(() => {
    function handleUnreadEvent(event: Event) {
      const detail = (event as CustomEvent<{ total: number }>).detail
      if (typeof detail?.total === 'number') {
        setUnreadTotal(Math.max(0, detail.total))
      }
    }
    window.addEventListener('sr666:unread-count-change', handleUnreadEvent)
    return () => {
      window.removeEventListener('sr666:unread-count-change', handleUnreadEvent)
    }
  }, [])

  const hasUnreadMessages = isAuthenticated && unreadTotal > 0
  const isOnSupportPage = currentPath === ROUTES.SUPPORT

  function handleNavClick(path: AppRoutePath) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()
      onNavigate(path)
    }
  }

  return (
    <div className="app-shell">
      <header
        className={cn('app-topbar', hideMobileHeader && 'app-topbar--hide-mobile')}
      >
        <a
          href={ROUTES.HOME}
          className="app-brand"
          aria-label={`${env.appName} Home`}
          onClick={handleNavClick(ROUTES.HOME)}
        >
          <span className="app-brand-mark" aria-hidden="true">
            {env.appName}
          </span>
          <span className="app-brand-text">{env.appName}</span>
        </a>

        <a
          href={ROUTES.HOME}
          className="app-mobile-home-pill"
          aria-label="Go to Home"
          onClick={handleNavClick(ROUTES.HOME)}
        >
          <HomeIcon width={15} height={15} filled />
          <span>Home</span>
        </a>

        <nav className="app-desktop-nav" aria-label="Primary">
          {NAV_ITEMS.map(({ path, label, Icon, badge }) => {
            const isActive = currentPath === path
            const showDot =
              path === ROUTES.SUPPORT && hasUnreadMessages && !isOnSupportPage
            return (
              <a
                key={path}
                href={path}
                className={cn(
                  'app-desktop-link',
                  isActive && 'app-desktop-link--active',
                )}
                aria-current={isActive ? 'page' : undefined}
                onClick={handleNavClick(path)}
              >
                <span className="app-desktop-icon-wrap">
                  <Icon
                    width={18}
                    height={18}
                    filled={isActive}
                    className="app-nav-icon"
                  />
                </span>
                <span className="app-desktop-label-wrap">
                  <span>{label}</span>
                  {showDot ? (
                    <span
                      className="app-nav-dot app-nav-dot--desktop-text"
                      aria-label="Unread notifications"
                    />
                  ) : null}
                </span>
                {badge ? <span className="app-nav-badge">{badge}</span> : null}
              </a>
            )
          })}
        </nav>
      </header>

      <main
        className={cn(
          'app-main',
          hideMobileHeader && 'app-main--flush-mobile',
          currentPath !== ROUTES.HOME && 'app-main--with-bottom-nav',
        )}
      >
        {children}
      </main>

      {currentPath === ROUTES.HOME ? (
        <DeferredSection minHeight={180} rootMargin="200px 0px">
          <AppFooter onNavigate={onNavigate} />
        </DeferredSection>
      ) : null}

      <nav className="app-bottom-nav" aria-label="Mobile navigation">
        {NAV_ITEMS.map(({ path, label, Icon, badge }) => {
          const isActive = currentPath === path
          const showDot =
            path === ROUTES.SUPPORT && hasUnreadMessages && !isOnSupportPage
          return (
            <a
              key={path}
              href={path}
              className={cn(
                'app-bottom-link',
                isActive && 'app-bottom-link--active',
              )}
              aria-current={isActive ? 'page' : undefined}
              onClick={handleNavClick(path)}
            >
              <span className="app-bottom-icon-wrap">
                <Icon
                  width={22}
                  height={22}
                  filled={isActive}
                  className="app-nav-icon"
                />
                {showDot ? (
                  <span
                    className="app-nav-dot"
                    aria-label="Unread notifications"
                  />
                ) : null}
                {badge ? (
                  <span className="app-nav-badge app-bottom-badge">{badge}</span>
                ) : null}
              </span>
              <span>{label}</span>
            </a>
          )
        })}
      </nav>
    </div>
  )
}
