import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui'
import { ROUTES } from '@/constants'
import { useAuth } from '../hooks/useAuth'

export interface LoginCardProps {
  onSuccess?: () => void
  onNavigateRegister?: () => void
}

/**
 * Feature-owned login form component.
 */
export function LoginCard({ onSuccess, onNavigateRegister }: LoginCardProps) {
  const { login, isLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email and password.')
      return
    }

    try {
      await login({ email: email.trim(), password })
      onSuccess?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.')
    }
  }

  return (
    <form className="card auth-card" onSubmit={handleSubmit} noValidate>
      <h1 style={{ marginTop: 0, marginBottom: '0.25rem' }}>Sign in</h1>
      <p className="text-muted" style={{ marginTop: 0, marginBottom: '1.5rem' }}>
        Demo authentication form powered by the <code>auth</code> feature module.
      </p>

      <div className="field">
        <label htmlFor="auth-email">Email</label>
        <input
          id="auth-email"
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
