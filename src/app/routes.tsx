import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { PageSkeleton } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { AuthModal, AuthSuccessModal, useAuth } from '@/features/auth'
import type { AuthModalTab } from '@/features/auth'
import { MainLayout } from '@/layouts'

// Route-level code splitting so only the visible screen's JS chunk loads first.
const HomePage = lazy(() => import('@/pages/HomePage').then((m) => ({ default: m.HomePage })))
const PromoPage = lazy(() => import('@/pages/PromoPage').then((m) => ({ default: m.PromoPage })))
const DepositPage = lazy(() => import('@/pages/DepositPage').then((m) => ({ default: m.DepositPage })))
const SupportPage = lazy(() => import('@/pages/SupportPage').then((m) => ({ default: m.SupportPage })))
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const ProfileEditPage = lazy(() => import('@/pages/ProfileEditPage').then((m) => ({ default: m.ProfileEditPage })))
const SecurityCenterPage = lazy(() => import('@/pages/SecurityCenterPage').then((m) => ({ default: m.SecurityCenterPage })))
const LoginPasswordPage = lazy(() => import('@/pages/LoginPasswordPage').then((m) => ({ default: m.LoginPasswordPage })))
const WithdrawalPasswordPage = lazy(() => import('@/pages/WithdrawalPasswordPage').then((m) => ({ default: m.WithdrawalPasswordPage })))
const GoogleAuthPage = lazy(() => import('@/pages/GoogleAuthPage').then((m) => ({ default: m.GoogleAuthPage })))
const ThirdPartyPage = lazy(() => import('@/pages/ThirdPartyPage').then((m) => ({ default: m.ThirdPartyPage })))
const SecurityQuestionPage = lazy(() => import('@/pages/SecurityQuestionPage').then((m) => ({ default: m.SecurityQuestionPage })))
const LoginDevicePage = lazy(() => import('@/pages/LoginDevicePage').then((m) => ({ default: m.LoginDevicePage })))
const RecordsPage = lazy(() => import('@/pages/RecordsPage').then((m) => ({ default: m.RecordsPage })))
const WithdrawalPage = lazy(() => import('@/pages/WithdrawalPage').then((m) => ({ default: m.WithdrawalPage })))
const InvitePage = lazy(() => import('@/pages/InvitePage').then((m) => ({ default: m.InvitePage })))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })))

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
    case ROUTES.PROFILE_EDIT:
      return ROUTES.PROFILE_EDIT
    case ROUTES.SECURITY:
      return ROUTES.SECURITY
    case ROUTES.LOGIN_PASSWORD:
      return ROUTES.LOGIN_PASSWORD
    case ROUTES.WITHDRAWAL_PASSWORD:
      return ROUTES.WITHDRAWAL_PASSWORD
    case ROUTES.GOOGLE_AUTH:
      return ROUTES.GOOGLE_AUTH
    case ROUTES.THIRD_PARTY:
      return ROUTES.THIRD_PARTY
    case ROUTES.SECURITY_QUESTION:
      return ROUTES.SECURITY_QUESTION
    case ROUTES.LOGIN_DEVICE:
      return ROUTES.LOGIN_DEVICE
    case ROUTES.RECORDS:
      return ROUTES.RECORDS
    case ROUTES.WITHDRAWAL:
      return ROUTES.WITHDRAWAL
    case ROUTES.INVITE:
      return ROUTES.INVITE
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

function isProtectedRoute(path: AppRoutePath): boolean {
  return (
    path === ROUTES.DEPOSIT ||
    path === ROUTES.PROFILE_EDIT ||
    path === ROUTES.SECURITY ||
    path === ROUTES.LOGIN_PASSWORD ||
    path === ROUTES.WITHDRAWAL_PASSWORD ||
    path === ROUTES.GOOGLE_AUTH ||
    path === ROUTES.THIRD_PARTY ||
    path === ROUTES.SECURITY_QUESTION ||
    path === ROUTES.LOGIN_DEVICE
  )
}

/**
 * Central route switcher.
 * Renders login/register as a blurred modal overlay above the active page.
 */
export function AppRoutes() {
  const { isAuthenticated } = useAuth()
  const [backgroundPath, setBackgroundPath] = useState<AppRoutePath>(() => {
    const initial = resolveRoutePath(window.location.pathname)
    if (getAuthTabFromPath(initial) || (!isAuthenticated && isProtectedRoute(initial))) {
      return ROUTES.PROFILE
    }
    return initial
  })
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab | null>(() => {
    const initial = resolveRoutePath(window.location.pathname)
    const tab = getAuthTabFromPath(initial)
    if (tab) return tab
    return isAuthenticated ? null : 'login'
  })
  const [pendingPath, setPendingPath] = useState<AppRoutePath | null>(() => {
    const initial = resolveRoutePath(window.location.pathname)
    return !isAuthenticated && isProtectedRoute(initial) ? initial : null
  })
  const [authSuccessMode, setAuthSuccessMode] = useState<AuthModalTab | null>(
    null,
  )

  const needsAuthRedirect = !isAuthenticated && isProtectedRoute(backgroundPath)
  const effectiveBackgroundPath = needsAuthRedirect
    ? ROUTES.PROFILE
    : backgroundPath
  const effectiveAuthModalTab =
    authModalTab ?? (needsAuthRedirect ? 'login' : null)

  useEffect(() => {
    function handlePopState() {
      const next = resolveRoutePath(window.location.pathname)
      const tab = getAuthTabFromPath(next)
      if (tab) {
        setPendingPath(null)
        setAuthModalTab(tab)
      } else if (!isAuthenticated && isProtectedRoute(next)) {
        setPendingPath(next)
        setAuthModalTab('login')
      } else {
        setPendingPath(null)
        setAuthModalTab(null)
        setBackgroundPath(next)
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [isAuthenticated])

  const navigate = useCallback(
    (path: AppRoutePath) => {
      if (path === ROUTES.NOT_FOUND) return
      const tab = getAuthTabFromPath(path)

      if (tab) {
        if (window.location.pathname !== path) {
          window.history.pushState(null, '', path)
        }
        setPendingPath(null)
        setAuthModalTab(tab)
        return
      }

      if (!isAuthenticated && isProtectedRoute(path)) {
        setPendingPath(path)
        setAuthModalTab('login')
        return
      }

      if (window.location.pathname !== path) {
        window.history.pushState(null, '', path)
      }

      setPendingPath(null)
      setAuthModalTab(null)
      setBackgroundPath(path)
      window.scrollTo({ top: 0 })
    },
    [isAuthenticated],
  )

  const closeAuthModal = useCallback(() => {
    setAuthModalTab(null)
    setPendingPath(null)
    if (needsAuthRedirect) {
      setBackgroundPath(ROUTES.PROFILE)
      if (window.location.pathname !== ROUTES.PROFILE) {
        window.history.replaceState(null, '', ROUTES.PROFILE)
      }
      return
    }
    if (window.location.pathname !== backgroundPath) {
      window.history.replaceState(null, '', backgroundPath)
    }
  }, [backgroundPath, needsAuthRedirect])

  const handleAuthSuccess = useCallback(
    (mode: AuthModalTab) => {
      const destination = pendingPath ?? ROUTES.PROFILE
      setAuthModalTab(null)
      setPendingPath(null)
      setBackgroundPath(destination)
      setAuthSuccessMode(mode)
      if (window.location.pathname !== destination) {
        window.history.replaceState(null, '', destination)
      }
      window.scrollTo({ top: 0 })
    },
    [pendingPath],
  )

  function renderPage() {
    switch (effectiveBackgroundPath) {
      case ROUTES.PROMO:
        return <PromoPage onNavigate={navigate} />
      case ROUTES.DEPOSIT:
        return <DepositPage onNavigate={navigate} />
      case ROUTES.SUPPORT:
        return <SupportPage onNavigate={navigate} />
      case ROUTES.PROFILE:
        return <ProfilePage onNavigate={navigate} />
      case ROUTES.PROFILE_EDIT:
        return <ProfileEditPage onNavigate={navigate} />
      case ROUTES.SECURITY:
        return <SecurityCenterPage onNavigate={navigate} />
      case ROUTES.LOGIN_PASSWORD:
        return <LoginPasswordPage onNavigate={navigate} />
      case ROUTES.WITHDRAWAL_PASSWORD:
        return <WithdrawalPasswordPage onNavigate={navigate} />
      case ROUTES.GOOGLE_AUTH:
        return <GoogleAuthPage onNavigate={navigate} />
      case ROUTES.THIRD_PARTY:
        return <ThirdPartyPage onNavigate={navigate} />
      case ROUTES.SECURITY_QUESTION:
        return <SecurityQuestionPage onNavigate={navigate} />
      case ROUTES.LOGIN_DEVICE:
        return <LoginDevicePage onNavigate={navigate} />
      case ROUTES.RECORDS:
        return <RecordsPage onNavigate={navigate} />
      case ROUTES.WITHDRAWAL:
        return <WithdrawalPage onNavigate={navigate} />
      case ROUTES.INVITE:
        return <InvitePage onNavigate={navigate} />
      case ROUTES.HOME:
        return <HomePage onNavigate={navigate} />
      default:
        return <NotFoundPage onNavigate={navigate} />
    }
  }

  return (
    <>
      <MainLayout
        currentPath={effectiveBackgroundPath}
        onNavigate={navigate}
        hideMobileHeader={
          effectiveBackgroundPath === ROUTES.HOME ||
          effectiveBackgroundPath === ROUTES.PROMO ||
          effectiveBackgroundPath === ROUTES.DEPOSIT ||
          effectiveBackgroundPath === ROUTES.PROFILE ||
          effectiveBackgroundPath === ROUTES.PROFILE_EDIT ||
          effectiveBackgroundPath === ROUTES.SECURITY ||
          effectiveBackgroundPath === ROUTES.LOGIN_PASSWORD ||
          effectiveBackgroundPath === ROUTES.WITHDRAWAL_PASSWORD ||
          effectiveBackgroundPath === ROUTES.GOOGLE_AUTH ||
          effectiveBackgroundPath === ROUTES.THIRD_PARTY ||
          effectiveBackgroundPath === ROUTES.SECURITY_QUESTION ||
          effectiveBackgroundPath === ROUTES.LOGIN_DEVICE ||
          effectiveBackgroundPath === ROUTES.RECORDS ||
          effectiveBackgroundPath === ROUTES.WITHDRAWAL ||
          effectiveBackgroundPath === ROUTES.INVITE ||
          effectiveBackgroundPath === ROUTES.SUPPORT
        }
      >
        <Suspense fallback={<PageSkeleton path={effectiveBackgroundPath} />}>
          {renderPage()}
        </Suspense>
      </MainLayout>

      {effectiveAuthModalTab ? (
        <AuthModal
          key={effectiveAuthModalTab}
          initialTab={effectiveAuthModalTab}
          onClose={closeAuthModal}
          onSuccess={handleAuthSuccess}
          onNavigate={navigate}
        />
      ) : null}

      {authSuccessMode ? (
        <AuthSuccessModal
          mode={authSuccessMode}
          onClose={() => setAuthSuccessMode(null)}
          onDeposit={() => {
            setAuthSuccessMode(null)
            setBackgroundPath(ROUTES.DEPOSIT)
            if (window.location.pathname !== ROUTES.DEPOSIT) {
              window.history.pushState(null, '', ROUTES.DEPOSIT)
            }
            window.scrollTo({ top: 0 })
          }}
        />
      ) : null}
    </>
  )
}
