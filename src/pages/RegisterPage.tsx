import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { RegisterCard } from '@/features/auth'

export interface RegisterPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page that renders the auth feature registration form.
 */
export function RegisterPage({ onNavigate }: RegisterPageProps) {
  return (
    <RegisterCard
      onSuccess={() => onNavigate(ROUTES.PROFILE)}
      onNavigateLogin={() => onNavigate(ROUTES.LOGIN)}
    />
  )
}
