import { Button, GiftIcon, ShieldCheckIcon, UserIcon } from "@/components/ui";
import { ROUTES } from "@/constants";
import type { AppRoutePath } from "@/constants";
import { useAuth } from "@/features/auth";

export interface ProfileHeaderProps {
  onNavigate: (path: AppRoutePath) => void;
}

/**
 * Displays the user avatar and login/register prompts or active account summary.
 */
export function ProfileHeader({ onNavigate }: ProfileHeaderProps) {
  const { user, isAuthenticated } = useAuth();
  const isSignedIn = Boolean(isAuthenticated && user);

  const accountMethodLabel = user?.accountId
    ? `ID: ${user.accountId}`
    : user?.phoneNumber
      ? "Phone linked"
      : "Member";

  return (
    <section className="profile-hero" aria-label="Account summary">
      <div className="profile-identity">
        <div className="profile-avatar" aria-hidden="true">
          <UserIcon width={28} height={28} />
        </div>

        {isSignedIn && user ? (
          <div className="profile-user-meta">
            <p className="profile-user-name">{user.name}</p>
            <p className="profile-user-email">{user.email}</p>
          </div>
        ) : (
          <p className="profile-greeting">
            Please first <strong>Login</strong> Or <strong>Register</strong>
          </p>
        )}
      </div>

      {isSignedIn && user ? (
        <div className="profile-hero-summary">
          <span className="profile-status-chip">
            <ShieldCheckIcon width={14} height={14} />
            <span>{accountMethodLabel}</span>
          </span>
          <div className="profile-hero-actions">
            <Button
              variant="secondary"
              onClick={() => onNavigate(ROUTES.PROFILE_EDIT)}
            >
              Edit profile
            </Button>
            <Button
              variant="secondary"
              onClick={() => onNavigate(ROUTES.SECURITY)}
            >
              Security
            </Button>
          </div>
        </div>
      ) : (
        <div className="profile-auth-actions">
          <Button variant="secondary" onClick={() => onNavigate(ROUTES.LOGIN)}>
            Login
          </Button>
          <span className="profile-register-wrap">
            <Button onClick={() => onNavigate(ROUTES.REGISTER)}>Register</Button>
            <span className="profile-reward-pill profile-reward-pill--float">
              <GiftIcon width={12} height={12} />
              10-666
            </span>
          </span>
        </div>
      )}
    </section>
  );
}
