import type { AppRoutePath } from '@/constants'
import { SupportView } from '@/features/support'

export interface SupportPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page that renders the Message Center and support feature.
 */
export function SupportPage({ onNavigate }: SupportPageProps) {
  return <SupportView onNavigate={onNavigate} />
}
