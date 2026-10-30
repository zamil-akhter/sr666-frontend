import { useEffect, useState } from 'react'
import {
  Button,
  CheckIcon,
  CloseIcon,
  GiftIcon,
  WalletIcon,
} from '@/components/ui'
import type { AuthModalTab } from './AuthModal'
import './AuthSuccessModal.css'

export interface AuthSuccessModalProps {
  mode: AuthModalTab
  onClose: () => void
  onDeposit: () => void
}

/**
 * Celebratory confirmation modal shown immediately after login or registration succeeds.
 */
export function AuthSuccessModal({
  mode,
  onClose,
  onDeposit,
}: AuthSuccessModalProps) {
  const [notice, setNotice] = useState<string | null>(null)
  const isRegister = mode === 'register'

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  return (
    <div
      className="auth-success-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-success-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="auth-success-card">
        <button
          type="button"
          className="auth-success-close"
          aria-label="Close success modal"
          onClick={onClose}
        >
          <CloseIcon width={18} height={18} />
        </button>

        <div className="auth-success-ring" aria-hidden="true">
          <CheckIcon width={30} height={30} />
        </div>

        <h2 id="auth-success-title" className="auth-success-title">
          {isRegister ? 'Registration Successful!' : 'Login Successful!'}
        </h2>

        <div className="auth-success-meta">
          <p>
            {isRegister ? 'New Member Benefits!' : 'Welcome Back to SR666!'}
          </p>
          <p>
            {isRegister ? (
              <>
                Get a bonus of{' '}
                <span className="auth-success-highlight">Rs 6,666</span> on your
                first deposit!
              </>
            ) : (
              <>
                Enjoy{' '}
                <span className="auth-success-highlight">+3% cashback</span> on
                your next eligible deposit!
              </>
            )}
          </p>
        </div>

        {notice ? (
          <p className="auth-success-notice" role="status">
            {notice}
          </p>
        ) : null}

        <div className="auth-success-actions">
          <span className="auth-success-btn-wrap">
            <span className="auth-success-badge">
              <GiftIcon width={10} height={10} />
              Earn bonus
            </span>
            <Button
              variant="secondary"
              className="auth-success-btn"
              onClick={() =>
                setNotice('App download package will be available soon.')
              }
            >
              <GiftIcon width={16} height={16} filled />
              <span>Download APP</span>
            </Button>
          </span>

          <span className="auth-success-btn-wrap">
            <span className="auth-success-badge">
              <GiftIcon width={10} height={10} />
              {isRegister ? 'Rs 6,666 bonus' : '+3% bonus'}
            </span>
            <Button className="auth-success-btn" onClick={onDeposit}>
              <WalletIcon width={16} height={16} filled />
              <span>Deposit Now</span>
            </Button>
          </span>
        </div>
      </div>
    </div>
  )
}
