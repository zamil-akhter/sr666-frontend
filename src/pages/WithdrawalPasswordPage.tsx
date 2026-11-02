import type { AppRoutePath } from '@/constants'
import { WithdrawalPasswordView } from '@/features/profile'

export interface WithdrawalPasswordPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page for configuring the 6-digit withdrawal password.
 */
export function WithdrawalPasswordPage({
  onNavigate,
}: WithdrawalPasswordPageProps) {
  return <WithdrawalPasswordView onNavigate={onNavigate} />
}
