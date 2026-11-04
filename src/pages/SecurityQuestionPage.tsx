import type { AppRoutePath } from '@/constants'
import { SecurityQuestionView } from '@/features/profile'

export interface SecurityQuestionPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page for configuring a recovery security question.
 */
export function SecurityQuestionPage({
  onNavigate,
}: SecurityQuestionPageProps) {
  return <SecurityQuestionView onNavigate={onNavigate} />
}
