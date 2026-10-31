import type { AppRoutePath } from '@/constants'
import { ProfileDetailsView } from '@/features/profile'

export interface ProfileEditPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page rendering editable profile details for signed-in users.
 */
export function ProfileEditPage({ onNavigate }: ProfileEditPageProps) {
  return <ProfileDetailsView onNavigate={onNavigate} />
}
