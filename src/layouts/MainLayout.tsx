import type { ReactNode } from 'react'
import { env } from '@/config/env'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'

export interface MainLayoutProps {
  children: ReactNode
  currentPath: AppRoutePath
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Default shell layout with header navigation, content container, and footer.
 */
export function MainLayout({ children, currentPath, onNavigate }: MainLayoutProps) {
  return (
    <div className="app-layout">
      <header className="app-header">
        <a
          href={ROUTES.HOME}
          className="app-brand"
          onClick={(event) => {
            event.preventDefault()
            onNavigate(ROUTES.HOME)
          }}
        >
          {env.appName}
        </a>
        <nav className="app-nav" aria-label="Primary">
          <a
            href={ROUTES.HOME}
            aria-current={currentPath === ROUTES.HOME ? 'page' : undefined}
            onClick={(event) => {
              event.preventDefault()
              onNavigate(ROUTES.HOME)
            }}
          >
            Home
          </a>
          <a
            href={ROUTES.LOGIN}
            aria-current={currentPath === ROUTES.LOGIN ? 'page' : undefined}
            onClick={(event) => {
              event.preventDefault()
              onNavigate(ROUTES.LOGIN)
            }}
          >
            Sign in
          </a>
        </nav>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        {env.appName} &middot; Feature-based React architecture
      </footer>
    </div>
  )
}
