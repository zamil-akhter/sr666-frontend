export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4

export interface PasswordStrengthResult {
  score: PasswordStrengthScore
  label: '' | 'Weak' | 'Fair' | 'Good' | 'Strong'
}

/**
 * Evaluates a password into a 0-4 strength score based on length and character variety.
 */
export function getPasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return { score: 0, label: '' }
  }

  let score = 0
  if (password.length >= 6) score += 1
  if (password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password)) {
    score += 1
  }
  if (/\d/.test(password)) score += 1
  if (/[^a-zA-Z0-9]/.test(password)) score += 1

  const clamped = Math.min(4, Math.max(1, score)) as PasswordStrengthScore
  const labels: Record<PasswordStrengthScore, PasswordStrengthResult['label']> = {
    0: '',
    1: 'Weak',
    2: 'Fair',
    3: 'Good',
    4: 'Strong',
  }

  return { score: clamped, label: labels[clamped] }
}
