import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { toast } from 'react-toastify'
import {
  Button,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  DeviceIcon,
  GiftIcon,
  GoogleAuthenticatorIcon,
  InviteIcon,
  KeyIcon,
  MailIcon,
  ManageCardIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { useAuth } from '@/features/auth'
import { cn, copyToClipboard } from '@/utils'
import { securityQuestionApi } from '../api/securityQuestion.api'
import { withdrawalPasswordApi } from '../api/withdrawalPassword.api'
import { ActiveDevicesCard } from './ActiveDevicesCard'
import './SecurityCenter.css'

type SecurityActionId =
  | 'phone'
  | 'email'
  | 'totp'
  | 'login-password'
  | 'withdrawal-password'
  | 'security-question'

interface SecurityState {
  phone: string
  phoneVerified: boolean
  email: string
  totpLinked: boolean
  withdrawalPasswordSet: boolean
  securityQuestion: string
}

const STORAGE_PREFIX = 'sr666-security-state:'

function loadSecurityState(key: string): SecurityState {
  const defaults: SecurityState = {
    phone: '',
    phoneVerified: false,
    email: '',
    totpLinked: false,
    withdrawalPasswordSet: false,
    securityQuestion: '',
  }

  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return defaults
    return { ...defaults, ...(JSON.parse(raw) as Partial<SecurityState>) }
  } catch {
    return defaults
  }
}

export interface SecurityCenterViewProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Responsive Security Center screen displaying verification status, password controls,
 * and a live security strength score.
 */
export function SecurityCenterView({ onNavigate }: SecurityCenterViewProps) {
  const { user, accessToken, isAuthenticated } = useAuth()
  const memberName = user?.name ?? 'SR666 Member'
  const storageKey = `${STORAGE_PREFIX}${user?.id ?? 'guest'}`

  const [state, setState] = useState<SecurityState>(() =>
    loadSecurityState(storageKey),
  )

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return
    let cancelled = false
    securityQuestionApi
      .getMyQuestion(accessToken)
      .then((res) => {
        if (cancelled || !res.data) return
        const question = res.data.hasSecurityQuestion ? (res.data.question ?? '') : ''
        setState((prev) => {
          if (prev.securityQuestion === question) return prev
          const next = { ...prev, securityQuestion: question }
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(next))
          } catch {
            // Ignore storage errors.
          }
          return next
        })
      })
      .catch(() => {
        // Leave local cached value intact on transient failure.
      })

    withdrawalPasswordApi
      .getStatus(accessToken)
      .then((res) => {
        if (cancelled || !res.data) return
        const isSet = Boolean(res.data.isWithdrawalPasswordSet)
        setState((prev) => {
          if (prev.withdrawalPasswordSet === isSet) return prev
          const next = { ...prev, withdrawalPasswordSet: isSet }
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(next))
          } catch {
            // Ignore storage errors.
          }
          return next
        })
      })
      .catch(() => {
        // Leave local cached value intact on transient failure.
      })
    return () => {
      cancelled = true
    }
  }, [accessToken, isAuthenticated, storageKey])
  const [copiedAccount, setCopiedAccount] = useState(false)
  const [activeAction, setActiveAction] = useState<SecurityActionId | null>(
    null,
  )
  const [fieldValue, setFieldValue] = useState('')
  const [confirmValue, setConfirmValue] = useState('')

  useEffect(() => {
    if (!activeAction) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveAction(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeAction])

  // Only treat values containing '@' as a real email (AuthProvider falls back to phone/accountId for display).
  const candidateEmail = (state.email || user?.email || '').trim()
  const effectiveEmail = candidateEmail.includes('@') ? candidateEmail : ''

  const scoreInfo = useMemo(() => {
    const checks = [
      Boolean(state.phoneVerified),
      Boolean(effectiveEmail),
      Boolean(state.totpLinked),
      Boolean(state.withdrawalPasswordSet),
      Boolean(state.securityQuestion),
    ]
    const completed = checks.filter(Boolean).length
    const percent = Math.round((completed / checks.length) * 100)
    const level: 'low' | 'medium' | 'high' =
      percent >= 80 ? 'high' : percent >= 40 ? 'medium' : 'low'
    const label =
      level === 'high' ? 'Strong' : level === 'medium' ? 'Medium' : 'Low'
    return { completed, total: checks.length, percent, level, label }
  }, [state, effectiveEmail])

  function persist(next: SecurityState) {
    setState(next)
    window.localStorage.setItem(storageKey, JSON.stringify(next))
  }

  function openAction(id: SecurityActionId) {
    setConfirmValue('')
    if (id === 'phone') {
      setFieldValue(state.phone)
    } else if (id === 'email') {
      setFieldValue(effectiveEmail)
    } else if (id === 'security-question') {
      setFieldValue(state.securityQuestion)
    } else {
      setFieldValue('')
    }
    setActiveAction(id)
  }

  async function handleCopyAccount() {
    const success = await copyToClipboard(memberName)
    if (success) {
      setCopiedAccount(true)
      toast.success(`Copied "${memberName}" to clipboard.`)
      window.setTimeout(() => setCopiedAccount(false), 1800)
    } else {
      toast.error('Could not copy member account.')
    }
  }

  function handleSaveAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeAction) return

    if (activeAction === 'phone') {
      if (!fieldValue.trim()) {
        toast.error('Please enter a valid mobile number.')
        return
      }
      persist({ ...state, phone: fieldValue.trim(), phoneVerified: true })
      toast.success('Mobile phone verified (demo mode).')
    } else if (activeAction === 'email') {
      if (!fieldValue.includes('@')) {
        toast.error('Please enter a valid email address.')
        return
      }
      persist({ ...state, email: fieldValue.trim() })
      toast.success('Email address updated.')
    } else if (activeAction === 'totp') {
      if (fieldValue.trim().length < 6) {
        toast.error('Enter the 6-digit code from your authenticator app.')
        return
      }
      persist({ ...state, totpLinked: true })
      toast.success('Google Authenticator linked (demo mode).')
    } else if (activeAction === 'login-password') {
      if (fieldValue.length < 6 || fieldValue !== confirmValue) {
        toast.error('Passwords must match and be at least 6 characters.')
        return
      }
      toast.success('Login password updated (demo mode).')
    } else if (activeAction === 'withdrawal-password') {
      if (fieldValue.length < 6 || fieldValue !== confirmValue) {
        toast.error(
          'Withdrawal PIN/password must match and be at least 6 characters.',
        )
        return
      }
      persist({ ...state, withdrawalPasswordSet: true })
      toast.success('Withdrawal password configured (demo mode).')
    } else if (activeAction === 'security-question') {
      if (!fieldValue.trim() || !confirmValue.trim()) {
        toast.error('Please enter both a security question and answer.')
        return
      }
      persist({ ...state, securityQuestion: fieldValue.trim() })
      toast.success('Security question saved.')
    }

    setActiveAction(null)
  }

  function getModalMeta(id: SecurityActionId) {
    switch (id) {
      case 'phone':
        return {
          title: 'Mobile Phone',
          desc: 'Link your mobile number to receive OTP codes and unlock rewards.',
          placeholder: '+91-9876543210',
          inputType: 'tel' as const,
        }
      case 'email':
        return {
          title: 'Email Verification',
          desc: 'Add an email address for account recovery and security alerts.',
          placeholder: 'you@example.com',
          inputType: 'email' as const,
        }
      case 'totp':
        return {
          title: 'Google Authenticator',
          desc: 'Enter any 6-digit verification code to link 2FA (demo mode).',
          placeholder: '6-digit code',
          inputType: 'text' as const,
        }
      case 'login-password':
        return {
          title: 'Login Password',
          desc: 'Set a strong password with at least 6 characters.',
          placeholder: 'New login password',
          confirmPlaceholder: 'Confirm login password',
          inputType: 'password' as const,
        }
      case 'withdrawal-password':
        return {
          title: 'Withdrawal Password',
          desc: 'Protect your withdrawals with a dedicated password.',
          placeholder: 'New withdrawal password',
          confirmPlaceholder: 'Confirm withdrawal password',
          inputType: 'password' as const,
        }
      case 'security-question':
        return {
          title: 'Security Question',
          desc: 'Add a recovery question and answer known only to you.',
          placeholder: 'e.g. What is your favorite city?',
          confirmPlaceholder: 'Your answer',
          inputType: 'text' as const,
        }
    }
  }

  const activeMeta = activeAction ? getModalMeta(activeAction) : null

  return (
    <div className="security-page">
      <div className="security-mobile-bar">
        <button
          type="button"
          className="security-back-btn"
          aria-label="Go back to Profile"
          onClick={() => onNavigate(ROUTES.PROFILE)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
        <h1 className="security-mobile-title">Security Center</h1>
      </div>

      <h1 className="security-desktop-title">Security Center</h1>

      <section className="security-score-card" aria-label="Security score">
        <div className="security-score-head">
          <span className="security-score-title">
            <ShieldCheckIcon
              width={20}
              height={20}
              style={{ color: 'var(--color-primary-text)' }}
            />
            <span>Account Protection</span>
          </span>
          <span
            className={cn(
              'security-score-badge',
              `security-score-badge--${scoreInfo.level}`,
            )}
          >
            {scoreInfo.label} ({scoreInfo.percent}%)
          </span>
        </div>

        <div className="security-score-track">
          <div
            className="security-score-fill"
            style={{ width: `${scoreInfo.percent}%` }}
          />
        </div>

        <p className="security-score-meta">
          {scoreInfo.completed} of {scoreInfo.total} recommended security checks
          completed.
        </p>
      </section>

      <div className="security-grid">
        <section className="security-card" aria-label="Verification settings">
          <div className="security-row security-row--static">
            <span className="security-row-left">
              <span className="security-row-icon">
                <UserIcon width={20} height={20} filled />
              </span>
              <span className="security-row-label">Member account</span>
            </span>
            <span className="security-row-right">
              <span className="security-status security-status--account">
                {memberName}
              </span>
              <button
                type="button"
                className={cn(
                  'security-copy-btn',
                  copiedAccount && 'security-copy-btn--copied',
                )}
                aria-label="Copy member account"
                onClick={() => void handleCopyAccount()}
              >
                {copiedAccount ? (
                  <CheckIcon width={15} height={15} />
                ) : (
                  <CopyIcon width={15} height={15} />
                )}
              </button>
            </span>
          </div>

          <button
            type="button"
            className="security-row"
            onClick={() => openAction('phone')}
          >
            <span className="security-row-left">
              <span className="security-row-icon">
                <DeviceIcon width={20} height={20} />
              </span>
              <span className="security-row-label">Mobile Phone</span>
            </span>
            <span className="security-row-right">
              <span className="security-reward-pill">
                <GiftIcon width={10} height={10} />
                10-1,000
              </span>
              <span
                className={cn(
                  'security-status',
                  state.phoneVerified && 'security-status--ok',
                )}
              >
                {state.phoneVerified
                  ? 'Verified'
                  : state.phone
                    ? 'Added (Unverified)'
                    : 'Not added'}
              </span>
              <ChevronRightIcon width={18} height={18} className="security-chevron" />
            </span>
          </button>

          <button
            type="button"
            className="security-row"
            onClick={() => openAction('email')}
          >
            <span className="security-row-left">
              <span className="security-row-icon">
                <MailIcon width={20} height={20} />
              </span>
              <span className="security-row-label-wrap">
                <span className="security-row-label">Email</span>
                {!effectiveEmail ? (
                  <span className="security-dot" aria-hidden="true" />
                ) : null}
              </span>
            </span>
            <span className="security-row-right">
              <span
                className={cn(
                  'security-status',
                  Boolean(effectiveEmail) && 'security-status--ok',
                )}
              >
                {effectiveEmail || 'Unlinked'}
              </span>
              <ChevronRightIcon width={18} height={18} className="security-chevron" />
            </span>
          </button>

          <button
            type="button"
            className="security-row"
            onClick={() => onNavigate(ROUTES.GOOGLE_AUTH)}
          >
            <span className="security-row-left">
              <span className="security-row-icon">
                <GoogleAuthenticatorIcon width={21} height={21} />
              </span>
              <span className="security-row-label-wrap">
                <span className="security-row-label">Google Authenticator</span>
                {!state.totpLinked ? (
                  <span className="security-dot" aria-hidden="true" />
                ) : null}
              </span>
            </span>
            <span className="security-row-right">
              <span
                className={cn(
                  'security-status',
                  state.totpLinked && 'security-status--ok',
                )}
              >
                {state.totpLinked ? 'Linked' : 'Unlinked'}
              </span>
              <ChevronRightIcon width={18} height={18} className="security-chevron" />
            </span>
          </button>
        </section>

        <div className="security-col">
          <section className="security-card" aria-label="Passwords and recovery">
            <button
              type="button"
              className="security-row"
              onClick={() => onNavigate(ROUTES.LOGIN_PASSWORD)}
            >
              <span className="security-row-left">
                <span className="security-row-icon">
                  <KeyIcon width={20} height={20} />
                </span>
                <span className="security-row-label">Login Password</span>
              </span>
              <span className="security-row-right">
                <ChevronRightIcon width={18} height={18} className="security-chevron" />
              </span>
            </button>

            <button
              type="button"
              className="security-row"
              onClick={() => onNavigate(ROUTES.WITHDRAWAL_PASSWORD)}
            >
              <span className="security-row-left">
                <span className="security-row-icon">
                  <ManageCardIcon width={20} height={20} />
                </span>
                <span className="security-row-label-wrap">
                  <span className="security-row-label">Withdrawal Password</span>
                  {!state.withdrawalPasswordSet ? (
                    <span className="security-dot" aria-hidden="true" />
                  ) : null}
                </span>
              </span>
              <span className="security-row-right">
                <span
                  className={cn(
                    'security-status',
                    state.withdrawalPasswordSet && 'security-status--ok',
                  )}
                >
                  {state.withdrawalPasswordSet ? 'Set' : 'Unset'}
                </span>
                <ChevronRightIcon width={18} height={18} className="security-chevron" />
              </span>
            </button>

            <button
              type="button"
              className="security-row"
              onClick={() => onNavigate(ROUTES.SECURITY_QUESTION)}
            >
              <span className="security-row-left">
                <span className="security-row-icon">
                  <ShieldCheckIcon width={20} height={20} />
                </span>
                <span className="security-row-label-wrap">
                  <span className="security-row-label">Security Question</span>
                  {!state.securityQuestion ? (
                    <span className="security-dot" aria-hidden="true" />
                  ) : null}
                </span>
              </span>
              <span className="security-row-right">
                <span
                  className={cn(
                    'security-status',
                    Boolean(state.securityQuestion) && 'security-status--ok',
                  )}
                >
                  {state.securityQuestion ? 'Configured' : 'Unset'}
                </span>
                <ChevronRightIcon width={18} height={18} className="security-chevron" />
              </span>
            </button>
          </section>

          <section className="security-card" aria-label="Third-Party Accounts">
            <button
              type="button"
              className="security-row"
              onClick={() => onNavigate(ROUTES.THIRD_PARTY)}
            >
              <span className="security-row-left">
                <span className="security-row-icon">
                  <InviteIcon width={20} height={20} />
                </span>
                <span className="security-row-label">Third-Party Accounts</span>
              </span>
              <span className="security-row-right">
                <span className="security-reward-pill">
                  <GiftIcon width={10} height={10} />
                  30-666
                </span>
                <span className="security-status">Unlinked</span>
                <ChevronRightIcon width={18} height={18} className="security-chevron" />
              </span>
            </button>
          </section>
        </div>
      </div>

      <ActiveDevicesCard />

      {activeAction && activeMeta ? (
        <div
          className="security-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="security-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setActiveAction(null)
            }
          }}
        >
          <form className="security-modal-card" onSubmit={handleSaveAction}>
            <div className="security-modal-head">
              <h2 id="security-modal-title" className="security-modal-title">
                {activeMeta.title}
              </h2>
              <button
                type="button"
                className="security-modal-close"
                aria-label="Close dialog"
                onClick={() => setActiveAction(null)}
              >
                <CloseIcon width={18} height={18} />
              </button>
            </div>

            <p className="security-modal-desc">{activeMeta.desc}</p>

            <input
              type={activeMeta.inputType}
              className="field-input"
              placeholder={activeMeta.placeholder}
              value={fieldValue}
              onChange={(event) => setFieldValue(event.target.value)}
              autoFocus
            />

            {activeMeta.confirmPlaceholder ? (
              <input
                type={activeMeta.inputType}
                className="field-input"
                placeholder={activeMeta.confirmPlaceholder}
                value={confirmValue}
                onChange={(event) => setConfirmValue(event.target.value)}
              />
            ) : null}

            <div className="security-modal-actions">
              <Button
                variant="secondary"
                onClick={() => setActiveAction(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}
