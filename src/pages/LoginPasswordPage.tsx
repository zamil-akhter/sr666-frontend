import type { AppRoutePath } from '@/constants'
import { ChangePasswordView } from '@/features/profile'

export interface LoginPasswordPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page for updating the user's login password.
 */
export function LoginPasswordPage({ onNavigate }: LoginPasswordPageProps) {
  return <ChangePasswordView onNavigate={onNavigate} />
}
