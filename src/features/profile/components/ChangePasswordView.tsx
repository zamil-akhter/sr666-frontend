import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Button,
  CheckIcon,
  ChevronLeftIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { getPasswordStrength } from '@/features/auth'
import { cn } from '@/utils'
import './ChangePassword.css'

const STRENGTH_SEGMENTS = [1, 2, 3, 4] as const

export interface ChangePasswordViewProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Dedicated login password update screen featuring a live strength meter and checklist.
 */
export function ChangePasswordView({ onNavigate }: ChangePasswordViewProps) {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [status, setStatus] = useState<{
    message: string
    isError?: boolean
  } | null>(null)

  const strength = useMemo(
    () => getPasswordStrength(newPassword),
    [newPassword],
  )

  const rules = useMemo(
    () => [
      { id: 'len', label: 'At least 6 characters', met: newPassword.length >= 6 },
      {
        id: 'case',
        label: 'Upper & lowercase (8+)',
        met:
          newPassword.length >= 8 &&
          /[a-z]/.test(newPassword) &&
          /[A-Z]/.test(newPassword),
      },
      { id: 'num', label: 'Contains a number', met: /\d/.test(newPassword) },
      {
        id: 'sym',
        label: 'Contains a symbol',
        met: /[^a-zA-Z0-9]/.test(newPassword),
      },
    ],
    [newPassword],
  )

  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (newPassword.length < 6) {
      setStatus({
        message: 'New password must be at least 6 characters long.',
        isError: true,
      })
      return
    }
    if (newPassword !== confirmPassword) {
      setStatus({
        message: 'Passwords do not match. Please re-enter carefully.',
        isError: true,
      })
      return
    }

    setNewPassword('')
    setConfirmPassword('')
    setStatus({
      message: 'Login password updated successfully (demo mode).',
    })
  }

  return (
    <div className="chgpass-page">
      <div className="chgpass-mobile-bar">
        <button
          type="button"
          className="chgpass-back-btn"
          aria-label="Go back to Security Center"
          onClick={() => onNavigate(ROUTES.SECURITY)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
        <h1 className="chgpass-mobile-title">Login Password</h1>
      </div>

      <h1 className="chgpass-desktop-title">Login Password</h1>

      <form className="chgpass-card" onSubmit={handleSubmit} noValidate>
        <div className="chgpass-group">
          <label htmlFor="new-login-password" className="chgpass-label">
            Change Password
          </label>
          <div className="chgpass-field">
            <span className="chgpass-icon">
              <LockIcon width={18} height={18} />
            </span>
            <input
              id="new-login-password"
              type={showNew ? 'text' : 'password'}
              className="chgpass-input"
              autoComplete="new-password"
              placeholder="Enter new login password"
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value)
                setStatus(null)
              }}
              required
            />
            <button
              type="button"
              className="chgpass-eye-btn"
              aria-label={showNew ? 'Hide password' : 'Show password'}
              aria-pressed={showNew}
              onClick={() => setShowNew((prev) => !prev)}
            >
              {showNew ? (
                <EyeIcon width={18} height={18} />
              ) : (
                <EyeOffIcon width={18} height={18} />
              )}
            </button>
          </div>
        </div>

        <div
          className="chgpass-strength"
          aria-live="polite"
          aria-label={
            strength.label
              ? `Password strength: ${strength.label}`
              : 'Password strength'
          }
        >
          <span>Strength</span>
          <span className="chgpass-strength-bars">
            {STRENGTH_SEGMENTS.map((segment) => (
              <span
                key={segment}
                className={cn(
                  'chgpass-strength-bar',
                  strength.score >= segment &&
                    `chgpass-strength-bar--${strength.score}`,
                )}
              />
            ))}
          </span>
          {strength.label ? (
            <span
              className={cn(
                'chgpass-strength-label',
                `chgpass-strength-label--${strength.score}`,
              )}
            >
              {strength.label}
            </span>
          ) : null}
        </div>

        <ul className="chgpass-rules" aria-label="Password requirements">
          {rules.map((rule) => (
            <li
              key={rule.id}
              className={cn('chgpass-rule', rule.met && 'chgpass-rule--met')}
            >
              <span className="chgpass-rule-dot" aria-hidden="true">
                {rule.met ? <CheckIcon width={10} height={10} /> : null}
              </span>
              <span>{rule.label}</span>
            </li>
          ))}
        </ul>

        <div className="chgpass-group">
          <label htmlFor="confirm-login-password" className="chgpass-label">
            Confirm new password
          </label>
          <div className="chgpass-field">
            <span className="chgpass-icon">
              <LockIcon width={18} height={18} />
            </span>
            <input
              id="confirm-login-password"
              type={showConfirm ? 'text' : 'password'}
              className="chgpass-input"
              autoComplete="new-password"
              placeholder="Re-enter new login password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                setStatus(null)
              }}
              required
            />
            <button
              type="button"
              className="chgpass-eye-btn"
              aria-label={
                showConfirm
                  ? 'Hide confirmation password'
                  : 'Show confirmation password'
              }
              aria-pressed={showConfirm}
              onClick={() => setShowConfirm((prev) => !prev)}
            >
              {showConfirm ? (
                <EyeIcon width={18} height={18} />
              ) : (
                <EyeOffIcon width={18} height={18} />
              )}
            </button>
          </div>
          {confirmPassword.length > 0 ? (
            <p
              className={cn(
                'chgpass-match-hint',
                passwordsMatch
                  ? 'chgpass-match-hint--ok'
                  : 'chgpass-match-hint--err',
              )}
            >
              {passwordsMatch
                ? 'Passwords match.'
                : 'Passwords do not match yet.'}
            </p>
          ) : null}
        </div>

        {status ? (
          <p
            className={cn(
              'chgpass-status',
              status.isError && 'chgpass-status--error',
            )}
            role={status.isError ? 'alert' : 'status'}
          >
            {status.message}
          </p>
        ) : null}

        <Button type="submit" className="chgpass-submit">
          Confirm
        </Button>
      </form>
    </div>
  )
}
