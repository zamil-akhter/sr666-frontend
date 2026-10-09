import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Button,
  CheckIcon,
  CloseIcon,
  CodeBadgeIcon,
  EyeIcon,
  EyeOffIcon,
  GiftIcon,
  GoogleIcon,
  LockIcon,
  UserIcon,
} from '@/components/ui'
import { env } from '@/config/env'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { cn } from '@/utils'
import { useAuth } from '../hooks/useAuth'
import './AuthModal.css'

export type AuthModalTab = 'register' | 'login'
type LoginMethod = 'password' | 'code'

export interface AuthModalProps {
  initialTab?: AuthModalTab
  onClose: () => void
  onSuccess?: () => void
  onNavigate?: (path: AppRoutePath) => void
}

/**
 * Centered login and registration modal displayed over a blurred backdrop.
 */
export function AuthModal({
  initialTab = 'login',
  onClose,
  onSuccess,
  onNavigate,
}: AuthModalProps) {
  const { login, isLoading } = useAuth()
  const [activeTab, setActiveTab] = useState<AuthModalTab>(initialTab)
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('password')
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [code, setCode] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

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

  function handleTabChange(nextTab: AuthModalTab) {
    setActiveTab(nextTab)
    setError(null)
    setNotice(null)
  }

  function handleSendCode() {
    setError(null)
    if (!account.trim()) {
      setError('Please enter your phone number or account first.')
      return
    }
    setNotice('Verification code sent (demo mode).')
  }

  async function handleDemoLogin() {
    setError(null)
    setNotice(null)
    await login({ email: 'demo@sr666.app', password: 'demo-password' })
    onSuccess?.()
  }

  async function handleQuickLogin(provider: string) {
    setError(null)
    setNotice(null)
    await login({
      email: `${provider.toLowerCase()}@sr666.app`,
      password: 'quick-login',
    })
    onSuccess?.()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)

    if (!account.trim()) {
      setError('Please enter your phone number or account.')
      return
    }

    if (activeTab === 'login') {
      if (loginMethod === 'password' && !password.trim()) {
        setError('Please enter your password.')
        return
      }
      if (loginMethod === 'code' && !code.trim()) {
        setError('Please enter your verification code.')
        return
      }
    } else {
      if (!password.trim()) {
        setError('Please create a password.')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
    }

    try {
      await login({
        email: account.trim(),
        password: loginMethod === 'code' ? code.trim() : password,
      })
      onSuccess?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.')
    }
  }

  return (
    <div
      className="auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={activeTab === 'login' ? 'Login' : 'Register'}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="auth-modal-stack"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose()
          }
        }}
      >
        <div className="auth-modal-card">
        <div className="auth-modal-banner">
          <span className="auth-modal-logo-mark" aria-hidden="true">
            SR
          </span>
          <span className="auth-modal-brand">{env.appName}</span>
        </div>

        <div className="auth-modal-body">
          <div className="auth-modal-promo">
            <p>
              Free bonus for{' '}
              <span className="auth-modal-highlight">Rs 7,777</span>
            </p>
            <p>
              Invite 1 person And get a reward of{' '}
              <span className="auth-modal-highlight">Rs 5,000</span>
            </p>
          </div>

          <div className="auth-modal-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'register'}
              className={cn(
                'auth-modal-tab',
                activeTab === 'register' && 'auth-modal-tab--active',
              )}
              onClick={() => handleTabChange('register')}
            >
              <span>Register</span>
              <span className="auth-modal-badge">
                <GiftIcon width={10} height={10} />
                10-777
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'login'}
              className={cn(
                'auth-modal-tab',
                activeTab === 'login' && 'auth-modal-tab--active',
              )}
              onClick={() => handleTabChange('login')}
            >
              <span>Login</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <p className="auth-modal-support-label">
              {activeTab === 'login'
                ? 'Support Phone number/Account Login'
                : 'Support Phone number/Account Register'}
            </p>

            <div className="auth-modal-field">
              <span className="auth-modal-field-icon">
                <UserIcon width={18} height={18} />
              </span>
              <span className="auth-modal-required" aria-hidden="true">
                *
              </span>
              <input
                type="text"
                className="auth-modal-input"
                autoComplete="username"
                placeholder="Please enter Phone number/Account"
                aria-label="Phone number or account"
                value={account}
                onChange={(event) => setAccount(event.target.value)}
                required
              />
            </div>

            {activeTab === 'login' ? (
              <div className="auth-modal-modes">
                <button
                  type="button"
                  className={cn(
                    'auth-modal-mode-btn',
                    loginMethod === 'password' && 'auth-modal-mode-btn--active',
                  )}
                  onClick={() => {
                    setLoginMethod('password')
                    setError(null)
                    setNotice(null)
                  }}
                >
                  <LockIcon width={15} height={15} />
                  <span>Password Login</span>
                </button>

                <button
                  type="button"
                  className={cn(
                    'auth-modal-mode-btn',
                    loginMethod === 'code' && 'auth-modal-mode-btn--active',
                  )}
                  onClick={() => {
                    setLoginMethod('code')
                    setError(null)
                    setNotice(null)
                  }}
                >
                  <CodeBadgeIcon width={15} height={15} />
                  <span>Code login</span>
                </button>
              </div>
            ) : null}

            {activeTab === 'login' && loginMethod === 'code' ? (
              <div className="auth-modal-field">
                <span className="auth-modal-field-icon">
                  <CodeBadgeIcon width={18} height={18} />
                </span>
                <span className="auth-modal-required" aria-hidden="true">
                  *
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="auth-modal-input"
                  autoComplete="one-time-code"
                  placeholder="Enter verification code"
                  aria-label="Verification code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-modal-code-btn"
                  onClick={handleSendCode}
                >
                  Send code
                </button>
              </div>
            ) : (
              <div className="auth-modal-field">
                <span className="auth-modal-field-icon">
                  <LockIcon width={18} height={18} />
                </span>
                <span className="auth-modal-required" aria-hidden="true">
                  *
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="auth-modal-input"
                  autoComplete={
                    activeTab === 'login' ? 'current-password' : 'new-password'
                  }
                  placeholder="Enter password"
                  aria-label="Password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-modal-icon-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? (
                    <EyeIcon width={18} height={18} />
                  ) : (
                    <EyeOffIcon width={18} height={18} />
                  )}
                </button>
              </div>
            )}

            {activeTab === 'register' ? (
              <div className="auth-modal-field">
                <span className="auth-modal-field-icon">
                  <LockIcon width={18} height={18} />
                </span>
                <span className="auth-modal-required" aria-hidden="true">
                  *
                </span>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="auth-modal-input"
                  autoComplete="new-password"
                  placeholder="Confirm password"
                  aria-label="Confirm password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-modal-icon-btn"
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  aria-pressed={showConfirmPassword}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                >
                  {showConfirmPassword ? (
                    <EyeIcon width={18} height={18} />
                  ) : (
                    <EyeOffIcon width={18} height={18} />
                  )}
                </button>
              </div>
            ) : null}

            <button
              type="button"
              role="checkbox"
              aria-checked={remember}
              className="auth-modal-remember"
              onClick={() => setRemember((prev) => !prev)}
            >
              <span
                className={cn(
                  'auth-modal-checkbox',
                  remember && 'auth-modal-checkbox--checked',
                )}
                aria-hidden="true"
              >
                {remember ? <CheckIcon width={12} height={12} /> : null}
              </span>
              <span>Remember account password</span>
            </button>

            {error ? (
              <p className="auth-modal-error" role="alert">
                {error}
              </p>
            ) : null}

            {notice ? (
              <p className="auth-modal-notice" role="status">
                {notice}
              </p>
            ) : null}

            <Button
              type="submit"
              className="auth-modal-submit"
              disabled={isLoading}
            >
              {isLoading
                ? 'Please wait...'
                : activeTab === 'login'
                  ? 'Login'
                  : 'Register'}
            </Button>
          </form>

          <div className="auth-modal-links">
            <button
              type="button"
              className="auth-modal-link"
              onClick={() => {
                onClose()
                onNavigate?.(ROUTES.SUPPORT)
              }}
            >
              Customer Service
            </button>

            <button
              type="button"
              className="auth-modal-link"
              onClick={handleDemoLogin}
            >
              Demo
            </button>

            {activeTab === 'login' ? (
              <button
                type="button"
                className="auth-modal-link"
                onClick={() =>
                  setNotice('Password recovery is available via Customer Service.')
                }
              >
                Forgot Password
              </button>
            ) : (
              <button
                type="button"
                className="auth-modal-link"
                onClick={() => handleTabChange('login')}
              >
                Have account?
              </button>
            )}
          </div>

          <div className="auth-modal-divider">Quick login</div>

          <div className="auth-modal-quick-row">
            <span className="auth-modal-quick-item">
              <button
                type="button"
                className="auth-modal-quick-btn auth-modal-quick-btn--primary"
                aria-label="Quick ID login"
                onClick={() => handleQuickLogin('QuickID')}
              >
                ID
              </button>
              <span className="auth-modal-badge auth-modal-quick-badge">
                <GiftIcon width={10} height={10} />
                30-777
              </span>
            </span>

            <button
              type="button"
              className="auth-modal-quick-btn"
              aria-label="Login with Google"
              onClick={() => handleQuickLogin('Google')}
            >
              <GoogleIcon width={22} height={22} />
            </button>
          </div>
        </div>
      </div>

        <button
          type="button"
          className="auth-modal-close"
          aria-label="Close authentication modal"
          onClick={onClose}
        >
          <CloseIcon width={20} height={20} />
        </button>
      </div>
    </div>
  )
}
