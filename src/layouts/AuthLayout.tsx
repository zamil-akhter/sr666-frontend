import type { ReactNode } from 'react'

export interface AuthLayoutProps {
  children: ReactNode
}

/**
 * Centered layout dedicated to authentication screens such as login and signup.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  return <div className="auth-layout">{children}</div>
}
