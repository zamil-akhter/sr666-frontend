import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui'
import { ROUTES } from '@/constants'
import { useAuth } from '../hooks/useAuth'
import { REGISTER_AS } from '../types/auth.types'
import type { LoginPayload } from '../types/auth.types'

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

export interface LoginCardProps {
  onSuccess?: () => void
  onNavigateRegister?: () => void
}

/**
 * Feature-owned login form component.
 */
export function LoginCard({ onSuccess, onNavigateRegister }: LoginCardProps) {
  const { login, isLoading } = useAuth()
  const [identifierInput, setIdentifierInput] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!identifierInput.trim() || !password.trim()) {
      setError('Please enter both your account/phone and password.')
      return
    }

    try {
      const identifier = identifierInput.trim()
      const payload: LoginPayload = /^\d+$/.test(identifier)
        ? {
            loginAs: REGISTER_AS.PHONE,
            countryCode: '+92',
            phoneNumber: identifier,
            password,
          }
        : {
            loginAs: REGISTER_AS.ACCOUNT,
            accountId: identifier,
            password,
          }

      await login(payload)
      onSuccess?.()
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to sign in.'))
    }
  }

  return (
    <form className="card auth-card" onSubmit={handleSubmit} noValidate>
      <h1 style={{ marginTop: 0, marginBottom: '0.25rem' }}>Sign in</h1>
      <p className="text-muted" style={{ marginTop: 0, marginBottom: '1.5rem' }}>
        Sign in with your account ID or phone number.
      </p>

      <div className="field">
        <label htmlFor="auth-identifier">Account ID or Phone</label>
        <input
          id="auth-identifier"
          className="field-input"
          type="text"
          autoComplete="username"
          placeholder="demo123 or 9876543210"
          value={identifierInput}
          onChange={(event) => setIdentifierInput(event.target.value)}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="auth-password">Password</label>
        <input
          id="auth-password"
          className="field-input"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>

      {error ? (
        <p className="text-danger" role="alert" style={{ marginTop: 0 }}>
          {error}
        </p>
      ) : null}

      <Button type="submit" fullWidth disabled={isLoading}>
        {isLoading ? 'Signing in...' : 'Sign in'}
      </Button>

      {onNavigateRegister ? (
        <p
          className="text-muted"
          style={{ marginTop: '1rem', marginBottom: 0, textAlign: 'center' }}
        >
          New here?{' '}
          <a
            href={ROUTES.REGISTER}
            onClick={(event) => {
              event.preventDefault()
              onNavigateRegister()
            }}
          >
            Register
          </a>
        </p>
      ) : null}
    </form>
  )
}
