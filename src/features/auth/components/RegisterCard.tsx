import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui'
import { ROUTES } from '@/constants'
import { useAuth } from '../hooks/useAuth'
import { REGISTER_AS } from '../types/auth.types'

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message
  if (
    err &&
    typeof err === 'object' &&
    'message' in err &&
    typeof err.message === 'string'
  ) {
    return err.message
  }
  return fallback
}

export interface RegisterCardProps {
  onSuccess?: () => void
  onNavigateLogin?: () => void
}

/**
 * Feature-owned registration form component.
 */
export function RegisterCard({ onSuccess, onNavigateLogin }: RegisterCardProps) {
  const { register, isLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      const normalizedEmail = email.trim().toLowerCase()
      const derivedAccountId = normalizedEmail.split('@')[0] || normalizedEmail
      await register({
        registerAs: REGISTER_AS.ACCOUNT,
        accountId: derivedAccountId,
        email: normalizedEmail,
        password,
        agreedToTerms: true,
      })
      onSuccess?.()
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to create account.'))
    }
  }

  return (
    <form className="card auth-card" onSubmit={handleSubmit} noValidate>
      <h1 style={{ marginTop: 0, marginBottom: '0.25rem' }}>Register</h1>
      <p className="text-muted" style={{ marginTop: 0, marginBottom: '1.5rem' }}>
        Create an account to unlock profile rewards and account controls.
      </p>

      <div className="field">
        <label htmlFor="register-email">Email</label>
        <input
          id="register-email"
          className="field-input"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="register-password">Password</label>
        <input
          id="register-password"
          className="field-input"
          type="password"
          autoComplete="new-password"
          placeholder="Create a password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="register-confirm-password">Confirm password</label>
        <input
          id="register-confirm-password"
          className="field-input"
          type="password"
          autoComplete="new-password"
          placeholder="Confirm your password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
        />
      </div>

      {error ? (
        <p className="text-danger" role="alert" style={{ marginTop: 0 }}>
          {error}
        </p>
      ) : null}

      <Button type="submit" fullWidth disabled={isLoading}>
        {isLoading ? 'Creating account...' : 'Register'}
      </Button>

      {onNavigateLogin ? (
        <p
          className="text-muted"
          style={{ marginTop: '1rem', marginBottom: 0, textAlign: 'center' }}
        >
          Already have an account?{' '}
          <a
            href={ROUTES.LOGIN}
            onClick={(event) => {
              event.preventDefault()
              onNavigateLogin()
            }}
          >
            Login
          </a>
        </p>
      ) : null}
    </form>
  )
}
