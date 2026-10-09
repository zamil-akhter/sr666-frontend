import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { LoginCard } from '@/features/auth'

export interface LoginPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page that renders the auth feature login form.
 */
export function LoginPage({ onNavigate }: LoginPageProps) {
  return (
    <LoginCard
      onSuccess={() => onNavigate(ROUTES.PROFILE)}
      onNavigateRegister={() => onNavigate(ROUTES.REGISTER)}
    />
  )
}
