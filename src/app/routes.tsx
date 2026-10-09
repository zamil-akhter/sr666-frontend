import { useCallback, useEffect, useState } from 'react'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { AuthLayout, MainLayout } from '@/layouts'
import {
  DepositPage,
  HomePage,
  LoginPage,
  NotFoundPage,
  ProfilePage,
  PromoPage,
  RegisterPage,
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

/**
 * Central route switcher.
 * Uses the History API for zero-dependency routing; replace with `createBrowserRouter`
 * from `react-router-dom` when adding nested routes, loaders, or route guards.
 */
export function AppRoutes() {
  const [currentPath, setCurrentPath] = useState<AppRoutePath>(() =>
    resolveRoutePath(window.location.pathname),
  )

  useEffect(() => {
    function handlePopState() {
      setCurrentPath(resolveRoutePath(window.location.pathname))
    }

    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  const navigate = useCallback((path: AppRoutePath) => {
    if (path === ROUTES.NOT_FOUND) return
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path)
    }
    setCurrentPath(path)
    window.scrollTo({ top: 0 })
  }, [])

  switch (currentPath) {
    case ROUTES.LOGIN:
      return (
        <AuthLayout>
          <LoginPage onNavigate={navigate} />
        </AuthLayout>
      )
    case ROUTES.REGISTER:
      return (
        <AuthLayout>
          <RegisterPage onNavigate={navigate} />
        </AuthLayout>
      )
    case ROUTES.PROMO:
      return (
        <MainLayout currentPath={currentPath} onNavigate={navigate}>
          <PromoPage onNavigate={navigate} />
        </MainLayout>
      )
    case ROUTES.DEPOSIT:
      return (
        <MainLayout currentPath={currentPath} onNavigate={navigate}>
          <DepositPage onNavigate={navigate} />
        </MainLayout>
      )
    case ROUTES.SUPPORT:
      return (
        <MainLayout currentPath={currentPath} onNavigate={navigate}>
          <SupportPage onNavigate={navigate} />
        </MainLayout>
      )
    case ROUTES.PROFILE:
      return (
        <MainLayout
          currentPath={currentPath}
          onNavigate={navigate}
          hideMobileHeader
        >
          <ProfilePage onNavigate={navigate} />
        </MainLayout>
      )
    case ROUTES.HOME:
      return (
        <MainLayout currentPath={currentPath} onNavigate={navigate}>
          <HomePage onNavigate={navigate} />
        </MainLayout>
      )
    default:
      return (
        <MainLayout currentPath={currentPath} onNavigate={navigate}>
          <NotFoundPage onNavigate={navigate} />
        </MainLayout>
      )
  }
}
