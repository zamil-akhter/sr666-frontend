import { Button, GiftIcon, UserIcon } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { useAuth } from '@/features/auth'

export interface ProfileHeaderProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Displays the user avatar and login/register prompts or active account summary.
 */
export function ProfileHeader({ onNavigate }: ProfileHeaderProps) {
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <section className="profile-hero" aria-label="Account summary">
      <div className="profile-identity">
        <div className="profile-avatar" aria-hidden="true">
          <UserIcon width={28} height={28} />
        </div>

        {isAuthenticated && user ? (
          <div>
            <p className="profile-user-name">{user.name}</p>
            <p className="profile-user-email">{user.email}</p>
          </div>
        ) : (
          <p className="profile-greeting">
            Please first <strong>Login</strong> Or <strong>Register</strong>
          </p>
        )}
      </div>

      <div className="profile-auth-actions">
        {isAuthenticated && user ? (
          <Button variant="secondary" onClick={logout}>
            Sign out
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={() => onNavigate(ROUTES.LOGIN)}
            >
              Login
            </Button>
            <span className="profile-register-wrap">
              <Button onClick={() => onNavigate(ROUTES.REGISTER)}>
                Register
              </Button>
              <span className="profile-reward-pill profile-reward-pill--float">
                <GiftIcon width={12} height={12} />
                10-777
              </span>
            </span>
          </>
        )}
      </div>
    </section>
  )
}
