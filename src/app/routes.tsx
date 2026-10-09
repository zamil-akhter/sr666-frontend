import { useCallback, useEffect, useState } from 'react'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { AuthLayout, MainLayout } from '@/layouts'
import { HomePage, LoginPage, NotFoundPage } from '@/pages'

function resolveRoutePath(pathname: string): AppRoutePath {
  if (pathname === ROUTES.HOME) return ROUTES.HOME
  if (pathname === ROUTES.LOGIN) return ROUTES.LOGIN
  return ROUTES.NOT_FOUND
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
  }, [])

  switch (currentPath) {
    case ROUTES.LOGIN:
      return (
        <AuthLayout>
          <LoginPage onNavigate={navigate} />
        </AuthLayout>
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
