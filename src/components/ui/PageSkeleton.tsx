import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import './PageSkeleton.css'

export interface PageSkeletonProps {
  path: AppRoutePath
}

function SkeletonMenuCard({
  rows,
  showHeading = true,
}: {
  rows: number
  showHeading?: boolean
}) {
  return (
    <div className="psk-card">
      {showHeading ? (
        <span className="sk sk-line sk-line--xs psk-section-title" />
      ) : null}
      <div className="psk-menu-list">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="psk-menu-row">
            <span className="psk-menu-left">
              <span className="sk sk-box psk-menu-icon" />
              <span
                className="sk sk-line sk-line--md"
                style={{ width: index % 2 === 0 ? 124 : 96 }}
              />
            </span>
            <span className="psk-menu-right">
              {index === 0 && showHeading ? (
                <span className="sk sk-pill" style={{ width: 58, height: 20 }} />
              ) : null}
              <span className="sk sk-circle" style={{ width: 16, height: 16 }} />
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ProfileRouteSkeleton() {
  return (
    <div className="psk-page" aria-label="Loading profile page" aria-busy="true">
      <div className="psk-mobile-only psk-mobile-bar">
        <span className="sk sk-box" style={{ width: 52, height: 30 }} />
      </div>

      {/* Hero summary card (avatar, name/email, ID chip, Edit profile & Security buttons) */}
      <div className="psk-card psk-profile-hero">
        <div className="psk-profile-identity">
          <span className="sk sk-circle psk-profile-avatar" />
          <div className="psk-col-tight" style={{ flex: 1, minWidth: 0 }}>
            <span className="sk sk-line sk-line--lg" style={{ width: '48%', maxWidth: 200 }} />
            <span className="sk sk-line sk-line--sm" style={{ width: '64%', maxWidth: 240 }} />
          </div>
        </div>
        <div className="psk-profile-actions">
          <span className="sk sk-pill" style={{ width: 108, height: 28 }} />
          <div className="psk-profile-btn-row">
            <span className="sk sk-btn psk-btn-sm" />
            <span className="sk sk-btn psk-btn-sm" />
          </div>
        </div>
      </div>

      {/* Two-column layout matching ProfileView */}
      <div className="psk-two-col">
        <div className="psk-stack">
          {/* Quick Actions: Withdrawal, Deposit, Interest, Fund */}
          <div className="psk-card">
            <div className="psk-quick-grid">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="psk-quick-cell">
                  <span className="sk sk-box" style={{ width: 42, height: 42 }} />
                  <span className="sk sk-line sk-line--xs" style={{ width: 54 }} />
                </div>
              ))}
            </div>
          </div>

          {/* Account Records: My Record, Manage Withdrawal */}
          <SkeletonMenuCard rows={2} showHeading={false} />
        </div>

        <div className="psk-stack">
          {/* Rewards & Account: Invite, Profile, Security */}
          <SkeletonMenuCard rows={3} />
          {/* Support & Tools: Find us, Language, FAQ, Reward feedback */}
          <SkeletonMenuCard rows={4} />
          {/* Device & Session: Login device, Night mode, Logout */}
          <SkeletonMenuCard rows={3} />
        </div>
      </div>
    </div>
  )
}

function ProfileEditRouteSkeleton() {
  return (
    <div className="psk-page" aria-label="Loading profile details" aria-busy="true">
      <div className="psk-mobile-only psk-mobile-bar psk-mobile-bar--center">
        <span className="sk sk-circle psk-mobile-back" />
        <span className="sk sk-line sk-line--md" style={{ width: 120 }} />
      </div>
      <div className="psk-desktop-only psk-col-tight">
        <span className="sk sk-line sk-line--lg" style={{ width: 190 }} />
        <span className="sk sk-line sk-line--sm" style={{ width: 320 }} />
      </div>

      <div className="psk-card psk-profile-hero">
        <div className="psk-profile-identity">
          <span className="sk sk-circle" style={{ width: 76, height: 76 }} />
          <div className="psk-col-tight" style={{ flex: 1 }}>
            <div className="psk-inline-row">
              <span className="sk sk-pill" style={{ width: 64, height: 24 }} />
              <span className="sk sk-pill" style={{ width: 170, height: 26 }} />
            </div>
            <span className="sk sk-field" style={{ height: 42, marginTop: 6 }} />
          </div>
        </div>
        <div className="psk-completion-sk">
          <span className="sk sk-line sk-line--xs" style={{ width: 120 }} />
          <span className="sk sk-pill" style={{ width: '100%', height: 7 }} />
          <span className="sk sk-line sk-line--xs" style={{ width: 136 }} />
        </div>
      </div>

      <div className="psk-two-col-even">
        {[1, 2, 3, 4].map((card) => (
          <div key={card} className="psk-card psk-stack">
            <div className="psk-inline-row">
              <span className="sk sk-box" style={{ width: 40, height: 40 }} />
              <div className="psk-col-tight" style={{ flex: 1 }}>
                <span className="sk sk-line sk-line--md" style={{ width: '48%' }} />
                <span className="sk sk-line sk-line--xs" style={{ width: '72%' }} />
              </div>
            </div>
            {card === 3 ? (
              <div className="psk-two-col-even">
                {[1, 2, 3, 4].map((t) => (
                  <span key={t} className="sk sk-box" style={{ height: 64 }} />
                ))}
              </div>
            ) : (
              [1, 2, 3, 4].map((f) => (
                <div key={f} className="psk-col-tight">
                  <span className="sk sk-line sk-line--xs" style={{ width: 108 }} />
                  <span className="sk sk-field" />
                </div>
              ))
            )}
          </div>
        ))}
      </div>

      <div className="psk-card psk-actions-card">
        <span className="sk sk-btn" style={{ width: 140 }} />
        <span className="sk sk-btn" style={{ width: 140 }} />
      </div>
    </div>
  )
}

function SupportRouteSkeleton() {
  return (
    <div className="psk-page" aria-label="Loading message center" aria-busy="true">
      <div className="psk-mobile-only psk-mobile-bar psk-mobile-bar--center">
        <span className="sk sk-box psk-mobile-back" style={{ width: 52, height: 30, borderRadius: 'var(--radius-md)' }} />
        <span className="sk sk-line sk-line--md" style={{ width: 136 }} />
      </div>
      <span className="sk sk-line sk-line--lg psk-desktop-only" style={{ width: 190 }} />

      <div className="psk-tabs-row">
        {[72, 54, 62, 74, 118].map((w, i) => (
          <span key={i} className="sk sk-pill" style={{ width: w, height: 24 }} />
        ))}
      </div>

      <div className="psk-two-col">
        <div className="psk-card psk-stack">
          <span className="sk sk-line sk-line--md" style={{ width: 128 }} />
          {[1, 2, 3].map((n) => (
            <div key={n} className="psk-channel-sk">
              <div className="psk-inline-row">
                <span className="sk sk-circle" style={{ width: 44, height: 44 }} />
                <div className="psk-col-tight" style={{ flex: 1 }}>
                  <div className="psk-between">
                    <span className="sk sk-line sk-line--md" style={{ width: '48%' }} />
                    <span className="sk sk-pill" style={{ width: 64, height: 19 }} />
                  </div>
                  <span className="sk sk-line sk-line--xs" style={{ width: '32%' }} />
                </div>
              </div>
              <div className="psk-inline-row">
                <span className="sk sk-pill" style={{ flex: 1, height: 36 }} />
                <span className="sk sk-pill" style={{ width: 108, height: 36 }} />
              </div>
            </div>
          ))}
        </div>

        <div className="psk-card psk-stack">
          <span className="sk sk-line sk-line--md" style={{ width: 112 }} />
          <span className="sk sk-pill" style={{ width: '100%', height: 44 }} />
          <div className="psk-inline-row">
            {[74, 82, 78, 70].map((w, i) => (
              <span key={i} className="sk sk-box" style={{ width: w, height: 34 }} />
            ))}
          </div>
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="psk-between" style={{ padding: '10px 0' }}>
              <span className="sk sk-line sk-line--md" style={{ width: n % 2 === 0 ? '64%' : '76%' }} />
              <span className="sk sk-circle" style={{ width: 18, height: 18 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function DepositRouteSkeleton() {
  return (
    <div className="psk-page" aria-label="Loading deposit page" aria-busy="true">
      {/* Mobile header: SR666 badge + title + Support/Records icon circles */}
      <div className="psk-mobile-only psk-mobile-bar psk-mobile-bar--center">
        <span className="sk sk-box psk-mobile-back" style={{ width: 52, height: 30, borderRadius: 'var(--radius-md)' }} />
        <span className="sk sk-line sk-line--md" style={{ width: 88 }} />
        <div className="psk-mobile-right">
          <span className="sk sk-circle" style={{ width: 36, height: 36 }} />
          <span className="sk sk-circle" style={{ width: 36, height: 36 }} />
        </div>
      </div>

      {/* Desktop header */}
      <div className="psk-desktop-only psk-between">
        <span className="sk sk-line sk-line--lg" style={{ width: 120 }} />
        <div className="psk-inline-row">
          <span className="sk sk-btn" style={{ width: 108, height: 38 }} />
          <span className="sk sk-btn" style={{ width: 108, height: 38 }} />
        </div>
      </div>

      {/* Top Balance + Online deposit / Crypto tabs card */}
      <div className="psk-card psk-deposit-top">
        <div className="psk-inline-row">
          <span className="sk sk-line sk-line--sm" style={{ width: 58 }} />
          <span className="sk sk-line sk-line--md" style={{ width: 68 }} />
          <span className="sk sk-circle" style={{ width: 22, height: 22 }} />
        </div>
        <div className="psk-deposit-tabs">
          <div className="psk-inline-row">
            <span className="sk sk-box" style={{ width: 18, height: 18 }} />
            <span className="sk sk-line sk-line--md" style={{ width: 108 }} />
            <span className="sk sk-pill" style={{ width: 42, height: 18 }} />
          </div>
          <div className="psk-inline-row">
            <span className="sk sk-box" style={{ width: 18, height: 18 }} />
            <span className="sk sk-line sk-line--md" style={{ width: 64 }} />
            <span className="sk sk-pill" style={{ width: 42, height: 18 }} />
          </div>
        </div>
      </div>

      {/* Two-column Deposit body */}
      <div className="psk-deposit-grid">
        <div className="psk-card psk-stack">
          <span className="sk sk-line sk-line--md" style={{ width: 136 }} />
          <div className="psk-two-col-even">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className="sk sk-field" />
            ))}
          </div>
          <span className="sk sk-line sk-line--md" style={{ width: 128 }} />
          <span className="sk sk-field" style={{ height: 50 }} />
          <div className="psk-presets-grid">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <span key={n} className="sk sk-box" style={{ height: 48 }} />
            ))}
          </div>
        </div>

        <div className="psk-card psk-stack">
          <div className="psk-between">
            <span className="sk sk-line sk-line--md" style={{ width: 148 }} />
            <span className="sk sk-pill" style={{ width: 88, height: 22 }} />
          </div>
          {[1, 2, 3].map((n) => (
            <span key={n} className="sk sk-box" style={{ height: 44, width: '100%' }} />
          ))}
          <span className="sk sk-btn" style={{ width: '100%', height: 46 }} />
        </div>
      </div>
    </div>
  )
}

function PromoRouteSkeleton() {
  return (
    <div className="psk-page" aria-label="Loading promotions" aria-busy="true">
      <div className="psk-tabs-row">
        <span className="sk sk-box psk-mobile-only" style={{ width: 52, height: 30 }} />
        {[64, 72, 52, 82, 68, 56, 92, 64].map((w, i) => (
          <span key={i} className="sk sk-pill" style={{ width: w, height: 32, borderRadius: 'var(--radius-md)' }} />
        ))}
      </div>

      {/* Exact split layout: structured filter card + right promo cards grid */}
      <div className="psk-promo-layout">
        <aside className="psk-promo-sidebar" aria-hidden="true">
          <span className="sk sk-line sk-line--xs psk-desktop-only" style={{ width: 72 }} />
          {/* All, Corporate, NO Wallet */}
          {[1, 2, 3].map((n) => (
            <div key={n} className="psk-promo-cat">
              <span className="sk sk-box" style={{ width: 28, height: 28 }} />
              <span className="sk sk-line sk-line--xs" style={{ width: n === 2 ? 62 : 48 }} />
            </div>
          ))}
          {/* History & Refresh */}
          <span className="sk sk-box" style={{ height: 36, width: '100%' }} />
          <span className="sk sk-box" style={{ height: 36, width: '100%' }} />
        </aside>

        <div className="psk-promo-cards">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <span key={n} className="sk sk-box psk-promo-card" />
          ))}
        </div>
      </div>
    </div>
  )
}

function HomeRouteSkeleton() {
  return (
    <div className="psk-page" aria-label="Loading home page" aria-busy="true">
      <div className="psk-quick-strip">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className="sk sk-box" style={{ height: 52, flex: 1 }} />
        ))}
      </div>
      <span className="sk sk-box" style={{ width: '100%', height: 196, borderRadius: 'var(--radius-lg)' }} />
      <span className="sk sk-pill" style={{ width: '100%', height: 36 }} />
      <div className="psk-game-grid">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <span key={n} className="sk sk-box" style={{ aspectRatio: '3 / 4', width: '100%' }} />
        ))}
      </div>
    </div>
  )
}

function RecordsRouteSkeleton() {
  return (
    <div className="psk-page" aria-label="Loading records" aria-busy="true">
      <div className="psk-tabs-row">
        <span className="sk sk-circle psk-mobile-only" style={{ width: 34, height: 34 }} />
        {[82, 86, 60, 124, 118, 132].map((w, i) => (
          <span key={i} className="sk sk-pill" style={{ width: w, height: 22 }} />
        ))}
      </div>
      <div className="psk-desktop-only psk-col-tight">
        <span className="sk sk-line sk-line--lg" style={{ width: 140 }} />
        <span className="sk sk-line sk-line--sm" style={{ width: 340 }} />
      </div>
      <div className="psk-card psk-stack">
        <div className="psk-between">
          <div className="psk-col-tight">
            <span className="sk sk-line sk-line--xs" style={{ width: 96 }} />
            <span className="sk sk-line sk-line--lg" style={{ width: 88 }} />
          </div>
          <span className="sk sk-pill" style={{ width: 152, height: 34 }} />
        </div>
        <span className="sk sk-box" style={{ height: 48, width: '100%' }} />
      </div>
      <div className="psk-inline-row">
        {[86, 126, 112].map((w, i) => (
          <span key={i} className="sk sk-pill" style={{ width: w, height: 34 }} />
        ))}
      </div>
      <span className="sk sk-box" style={{ height: 220, width: '100%', borderRadius: 'var(--radius-lg)' }} />
    </div>
  )
}

function WithdrawalRouteSkeleton() {
  return (
    <div className="psk-page" aria-label="Loading withdrawal page" aria-busy="true">
      <div className="psk-tabs-row">
        <span className="sk sk-circle psk-mobile-only" style={{ width: 34, height: 34 }} />
        {[128, 126, 134].map((w, i) => (
          <span key={i} className="sk sk-pill" style={{ width: w, height: 22 }} />
        ))}
      </div>
      <div className="psk-card psk-between">
        <span className="sk sk-line sk-line--md" style={{ width: 168 }} />
        <span className="sk sk-circle" style={{ width: 24, height: 24 }} />
      </div>
      <div className="psk-card psk-stack">
        <div className="psk-two-col-even">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="psk-inline-row" style={{ padding: '10px 0' }}>
              <span className="sk sk-box" style={{ width: 38, height: 38 }} />
              <div className="psk-col-tight" style={{ flex: 1 }}>
                <span className="sk sk-line sk-line--md" style={{ width: n % 2 === 0 ? '68%' : '54%' }} />
                {n <= 3 ? <span className="sk sk-line sk-line--xs" style={{ width: '82%' }} /> : null}
              </div>
              <span className="sk sk-pill" style={{ width: 56, height: 20 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function GenericRouteSkeleton() {
  return (
    <div className="psk-page" aria-label="Loading page" aria-busy="true">
      <span className="sk sk-line sk-line--lg" style={{ width: 180 }} />
      <div className="psk-card psk-stack">
        <span className="sk sk-line sk-line--md" style={{ width: '44%' }} />
        <span className="sk sk-field" />
        <span className="sk sk-field" />
      </div>
      <div className="psk-card psk-stack">
        <span className="sk sk-line sk-line--md" style={{ width: '36%' }} />
        <span className="sk sk-box" style={{ height: 120, width: '100%' }} />
      </div>
    </div>
  )
}

/**
 * Route-aware structural skeleton shown while lazy-loaded route chunks load.
 */
export function PageSkeleton({ path }: PageSkeletonProps) {
  switch (path) {
    case ROUTES.PROFILE:
      return <ProfileRouteSkeleton />
    case ROUTES.PROFILE_EDIT:
      return <ProfileEditRouteSkeleton />
    case ROUTES.SUPPORT:
      return <SupportRouteSkeleton />
    case ROUTES.DEPOSIT:
      return <DepositRouteSkeleton />
    case ROUTES.PROMO:
      return <PromoRouteSkeleton />
    case ROUTES.HOME:
      return <HomeRouteSkeleton />
    case ROUTES.RECORDS:
      return <RecordsRouteSkeleton />
    case ROUTES.WITHDRAWAL:
      return <WithdrawalRouteSkeleton />
    default:
      return <GenericRouteSkeleton />
  }
}
