import type { AppRoutePath } from '@/constants'
import { LinkGoogleAuthView } from '@/features/profile'

export interface GoogleAuthPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page for linking Google Authenticator (2FA).
 */
export function GoogleAuthPage({ onNavigate }: GoogleAuthPageProps) {
  return <LinkGoogleAuthView onNavigate={onNavigate} />
}
