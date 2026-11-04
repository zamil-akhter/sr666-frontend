import { useState } from 'react'
import { ChevronLeftIcon, GiftIcon, GoogleIcon } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import './ThirdPartyAccounts.css'

export interface ThirdPartyAccountsViewProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Displays third-party account linking options (currently marked coming soon).
 */
export function ThirdPartyAccountsView({
  onNavigate,
}: ThirdPartyAccountsViewProps) {
  const [notice, setNotice] = useState<string | null>(null)

  return (
    <div className="thirdparty-page">
      <div className="thirdparty-mobile-bar">
        <button
          type="button"
          className="thirdparty-back-btn"
          aria-label="Go back to Security Center"
          onClick={() => onNavigate(ROUTES.SECURITY)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
        <h1 className="thirdparty-mobile-title">Third-Party Accounts</h1>
      </div>

      <h1 className="thirdparty-desktop-title">Third-Party Accounts</h1>

      <section className="thirdparty-card" aria-label="Link third-party login">
        <h2 className="thirdparty-heading">Link third-party login</h2>

        <div className="thirdparty-list">
          <div className="thirdparty-item-wrap">
            <span className="thirdparty-reward-pill">
              <GiftIcon width={10} height={10} />
              30-666
            </span>
            <button
              type="button"
              className="thirdparty-item"
              onClick={() =>
                setNotice('Not Only Wallet linking is coming soon.')
              }
            >
              <span className="thirdparty-item-left">
                <span className="thirdparty-wallet-badge" aria-hidden="true">
                  NO
                </span>
                <span className="thirdparty-name">Not Only Wallet</span>
              </span>
              <span className="thirdparty-link-label">Link</span>
            </button>
          </div>

          <div className="thirdparty-item-wrap">
            <button
              type="button"
              className="thirdparty-item"
              onClick={() =>
                setNotice('Google account linking is coming soon.')
              }
            >
              <span className="thirdparty-item-left">
                <span className="thirdparty-google-wrap">
                  <GoogleIcon width={20} height={20} />
                </span>
                <span className="thirdparty-name">Google</span>
              </span>
              <span className="thirdparty-link-label">Link</span>
            </button>
          </div>
        </div>

        {notice ? (
          <p className="thirdparty-notice" role="status">
            {notice}
          </p>
        ) : null}
      </section>
    </div>
  )
}
