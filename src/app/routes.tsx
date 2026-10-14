import { useCallback, useEffect, useState } from 'react'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { AuthModal } from '@/features/auth'
import type { AuthModalTab } from '@/features/auth'
import { MainLayout } from '@/layouts'
import {
  DepositPage,
  HomePage,
  NotFoundPage,
  ProfilePage,
  PromoPage,
  SupportPage,
} from '@/pages'

function resolveRoutePath(pathname: string): AppRoutePath {
  switch (pathname) {
    case ROUTES.HOME:
      return ROUTES.HOME
    case ROUTES.PROMO:
      return ROUTES.PROMO
    case ROUTES.DEPOSIT:
      return ROUTES.DEPOSIT
    case ROUTES.SUPPORT:
      return ROUTES.SUPPORT
    case ROUTES.PROFILE:
      return ROUTES.PROFILE
    case ROUTES.LOGIN:
      return ROUTES.LOGIN
    case ROUTES.REGISTER:
      return ROUTES.REGISTER
    default:
      return ROUTES.NOT_FOUND
  }
}

function getAuthTabFromPath(path: AppRoutePath): AuthModalTab | null {
  if (path === ROUTES.LOGIN) return 'login'
  if (path === ROUTES.REGISTER) return 'register'
  return null
}

/**
 * Central route switcher.
 * Renders login/register as a blurred modal overlay above the active page.
 */
export function AppRoutes() {
  const [backgroundPath, setBackgroundPath] = useState<AppRoutePath>(() => {
    const initial = resolveRoutePath(window.location.pathname)
    return getAuthTabFromPath(initial) ? ROUTES.PROFILE : initial
  })
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab | null>(() =>
    getAuthTabFromPath(resolveRoutePath(window.location.pathname)),
  )

  useEffect(() => {
    function handlePopState() {
      const next = resolveRoutePath(window.location.pathname)
      const tab = getAuthTabFromPath(next)
      if (tab) {
        setAuthModalTab(tab)
      } else {
        setAuthModalTab(null)
        setBackgroundPath(next)
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  const navigate = useCallback((path: AppRoutePath) => {
    if (path === ROUTES.NOT_FOUND) return
    const tab = getAuthTabFromPath(path)

    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path)
    }

    if (tab) {
      setAuthModalTab(tab)
      return
    }

    setAuthModalTab(null)
    setBackgroundPath(path)
    window.scrollTo({ top: 0 })
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModalTab(null)
    if (window.location.pathname !== backgroundPath) {
      window.history.replaceState(null, '', backgroundPath)
    }
  }, [backgroundPath])

  const handleAuthSuccess = useCallback(() => {
    setAuthModalTab(null)
    setBackgroundPath(ROUTES.PROFILE)
    if (window.location.pathname !== ROUTES.PROFILE) {
      window.history.replaceState(null, '', ROUTES.PROFILE)
    }
  }, [])

  function renderPage() {
    switch (backgroundPath) {
      case ROUTES.PROMO:
        return <PromoPage onNavigate={navigate} />
      case ROUTES.DEPOSIT:
        return <DepositPage onNavigate={navigate} />
      case ROUTES.SUPPORT:
        return <SupportPage onNavigate={navigate} />
      case ROUTES.PROFILE:
        return <ProfilePage onNavigate={navigate} />
      case ROUTES.HOME:
        return <HomePage onNavigate={navigate} />
      default:
        return <NotFoundPage onNavigate={navigate} />
    }
  }

  return (
    <>
      <MainLayout
        currentPath={backgroundPath}
        onNavigate={navigate}
        hideMobileHeader={
          backgroundPath === ROUTES.PROFILE || backgroundPath === ROUTES.SUPPORT
        }
      >
        {renderPage()}
      </MainLayout>

      {authModalTab ? (
        <AuthModal
          key={authModalTab}
          initialTab={authModalTab}
          onClose={closeAuthModal}
          onSuccess={handleAuthSuccess}
          onNavigate={navigate}
        />
      ) : null}
    </>
  )
}
