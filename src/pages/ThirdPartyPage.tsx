import type { AppRoutePath } from '@/constants'
import { ThirdPartyAccountsView } from '@/features/profile'

export interface ThirdPartyPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page for viewing third-party login linking options.
 */
export function ThirdPartyPage({ onNavigate }: ThirdPartyPageProps) {
  return <ThirdPartyAccountsView onNavigate={onNavigate} />
}
