import type { AppRoutePath } from '@/constants'
import { InviteView } from '@/features/invite'

export interface InvitePageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page that renders the Invite & Referral feature.
 */
export function InvitePage({ onNavigate }: InvitePageProps) {
  return <InviteView onNavigate={onNavigate} />
}
