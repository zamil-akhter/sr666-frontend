import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Button,
  CheckIcon,
  ChevronLeftIcon,
  CopyIcon,
  CrownIcon,
  DeviceIcon,
  FacebookIcon,
  GiftIcon,
  ProfileEditIcon,
  RecordsIcon,
  TelegramIcon,
  UserIcon,
  WhatsAppIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { useAuth } from '@/features/auth'
import type { UpdateMePayload } from '@/features/auth'
import { cn, copyToClipboard } from '@/utils'
import './ProfileDetails.css'

interface StoredProfileDetails {
  avatarIndex: number
  nickname: string
  phone: string
  whatsapp: string
  facebook: string
  telegram: string
  dateOfBirth: string
  dobLocked: boolean
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #0d9488, #065f46)',
  'linear-gradient(135deg, #0284c7, #1e3a8a)',
  'linear-gradient(135deg, #7c3aed, #db2777)',
  'linear-gradient(135deg, #d97706, #b45309)',
] as const

const STORAGE_KEY_PREFIX = 'sr666-profile-details:'

function formatIsoDate(value?: string): string {
  if (!value) return ''
  return value.length >= 10 ? value.slice(0, 10) : value
}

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

function getEighteenYearsAgoDate(): { iso: string; display: string } {
  const date = new Date()
  date.setFullYear(date.getFullYear() - 18)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return {
    iso: `${year}-${month}-${day}`,
    display: `${day}/${month}/${year}`,
  }
}

function loadStoredDetails(storageKey: string): StoredProfileDetails {
  const defaults: StoredProfileDetails = {
    avatarIndex: 0,
    nickname: '',
    phone: '',
    whatsapp: '',
    facebook: '',
    telegram: '',
    dateOfBirth: '',
    dobLocked: false,
  }

  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Partial<StoredProfileDetails>
    return {
      ...defaults,
      ...parsed,
    }
  } catch {
    return defaults
  }
}

export interface ProfileDetailsViewProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Editable profile details screen accessible to signed-in users from Profile -> Profile.
 */
export function ProfileDetailsView({ onNavigate }: ProfileDetailsViewProps) {
  const { user, accessToken, refreshUser, updateUser } = useAuth()
  const displayName = user?.accountId || user?.name || 'SR666 Member'
  const memberId = user?.id ?? '—'
  const storageKey = `${STORAGE_KEY_PREFIX}${user?.id ?? 'guest'}`

  const [details, setDetails] = useState<StoredProfileDetails>(() =>
    loadStoredDetails(storageKey),
  )
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [isFetching, setIsFetching] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [status, setStatus] = useState<{
    message: string
    isError?: boolean
  } | null>(null)

  useEffect(() => {
    if (!accessToken) return

    let isCancelled = false

    Promise.resolve()
      .then(() => {
        if (!isCancelled) {
          setIsFetching(true)
        }
        return refreshUser()
      })
      .then((backendUser) => {
        if (isCancelled || !backendUser) return

        const formattedDob = formatIsoDate(backendUser.dateOfBirth)
        const formattedPhone =
          backendUser.countryCode && backendUser.phoneNumber
            ? `${backendUser.countryCode} ${backendUser.phoneNumber}`
            : ''

        setDetails((prev) => {
          const nextDetails: StoredProfileDetails = {
            ...prev,
            nickname: backendUser.nickName ?? prev.nickname,
            phone: formattedPhone || prev.phone,
            whatsapp: backendUser.socialAccounts?.whatsapp ?? prev.whatsapp,
            facebook: backendUser.socialAccounts?.facebook ?? prev.facebook,
            telegram: backendUser.socialAccounts?.telegram ?? prev.telegram,
            dateOfBirth: formattedDob || prev.dateOfBirth,
            dobLocked: Boolean(formattedDob || prev.dobLocked),
          }
          window.localStorage.setItem(storageKey, JSON.stringify(nextDetails))
          return nextDetails
        })
      })
      .catch((err: unknown) => {
        if (isCancelled) return
        setStatus({
          message: extractErrorMessage(err, 'Failed to load profile details.'),
          isError: true,
        })
      })
      .finally(() => {
        if (!isCancelled) {
          setIsFetching(false)
        }
      })

    return () => {
      isCancelled = true
    }
  }, [accessToken, refreshUser, storageKey])

  const cutoff = useMemo(() => getEighteenYearsAgoDate(), [])
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || 'U'

  function updateField<K extends keyof StoredProfileDetails>(
    key: K,
    value: StoredProfileDetails[K],
  ) {
    setDetails((prev) => ({ ...prev, [key]: value }))
    setStatus(null)
  }

  async function handleCopy(key: string, value: string, label: string) {
    const success = await copyToClipboard(value)
    if (success) {
      setCopiedKey(key)
      setStatus({ message: `Copied ${label} to clipboard.` })
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev))
      }, 1800)
    } else {
      setStatus({
        message: `Could not copy ${label}. Please try again.`,
        isError: true,
      })
    }
  }

  function handleCycleAvatar() {
    updateField('avatarIndex', (details.avatarIndex + 1) % AVATAR_GRADIENTS.length)
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedNickname = details.nickname.trim()
    if (trimmedNickname && trimmedNickname.length < 2) {
      setStatus({
        message: 'Nickname must be at least 2 characters long.',
        isError: true,
      })
      return
    }

    if (details.dateOfBirth && !details.dobLocked) {
      if (details.dateOfBirth > cutoff.iso) {
        setStatus({
          message: `You must be at least 18 years old (born on or before ${cutoff.display}).`,
          isError: true,
        })
        return
      }
    }

    if (!accessToken) {
      const nextDetails: StoredProfileDetails = {
        ...details,
        nickname: trimmedNickname,
        dobLocked: Boolean(details.dobLocked || details.dateOfBirth),
      }
      setDetails(nextDetails)
      window.localStorage.setItem(storageKey, JSON.stringify(nextDetails))
      setStatus({ message: 'Profile details saved locally (demo mode).' })
      return
    }

    const socialAccounts: NonNullable<UpdateMePayload['socialAccounts']> = {}
    if (details.whatsapp.trim()) socialAccounts.whatsapp = details.whatsapp.trim()
    if (details.facebook.trim()) socialAccounts.facebook = details.facebook.trim()
    if (details.telegram.trim()) socialAccounts.telegram = details.telegram.trim()

    const payload: UpdateMePayload = {
      ...(trimmedNickname ? { nickName: trimmedNickname } : {}),
      ...(!details.dobLocked && details.dateOfBirth
        ? { dateOfBirth: details.dateOfBirth }
        : {}),
      ...(Object.keys(socialAccounts).length > 0 ? { socialAccounts } : {}),
    }

    setIsSaving(true)
    setStatus(null)
    try {
      const updatedUser = await updateUser(payload)
      if (updatedUser) {
        const formattedDob = formatIsoDate(updatedUser.dateOfBirth)
        const formattedPhone =
          updatedUser.countryCode && updatedUser.phoneNumber
            ? `${updatedUser.countryCode} ${updatedUser.phoneNumber}`
            : ''
        const nextDetails: StoredProfileDetails = {
          ...details,
          nickname: updatedUser.nickName ?? details.nickname,
          phone: formattedPhone || details.phone,
          whatsapp: updatedUser.socialAccounts?.whatsapp ?? details.whatsapp,
          facebook: updatedUser.socialAccounts?.facebook ?? details.facebook,
          telegram: updatedUser.socialAccounts?.telegram ?? details.telegram,
          dateOfBirth: formattedDob || details.dateOfBirth,
          dobLocked: Boolean(formattedDob || details.dobLocked),
        }
        setDetails(nextDetails)
        window.localStorage.setItem(storageKey, JSON.stringify(nextDetails))
      }
      setStatus({ message: 'Profile details saved successfully.' })
    } catch (err) {
      setStatus({
        message: extractErrorMessage(err, 'Failed to save profile details.'),
        isError: true,
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="pdetails-page" onSubmit={handleSave} noValidate>
      <div className="pdetails-mobile-bar">
        <button
          type="button"
          className="pdetails-back-btn"
          aria-label="Go back to Profile"
          onClick={() => onNavigate(ROUTES.PROFILE)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
        <h1 className="pdetails-mobile-title">Profile</h1>
      </div>

      <h1 className="pdetails-desktop-title">Profile Details</h1>

      <section className="pdetails-card" aria-label="Account identity">
        <div className="pdetails-hero">
          <div className="pdetails-avatar-wrap">
            <div
              className="pdetails-avatar"
              style={{
                background:
                  AVATAR_GRADIENTS[details.avatarIndex % AVATAR_GRADIENTS.length],
              }}
              aria-hidden="true"
            >
              {avatarInitial}
            </div>
            <button
              type="button"
              className="pdetails-avatar-edit"
              aria-label="Change avatar color"
              onClick={handleCycleAvatar}
            >
              <ProfileEditIcon width={13} height={13} />
            </button>
          </div>

          <div className="pdetails-identity-meta">
            <div className="pdetails-id-row">
              <span className="pdetails-vip-badge">
                <CrownIcon width={11} height={11} filled />
                VIP 0
              </span>
              <span className="pdetails-id-text">ID: {memberId}</span>
              <button
                type="button"
                className={cn(
                  'pdetails-inline-copy',
                  copiedKey === 'id' && 'pdetails-inline-copy--copied',
                )}
                aria-label="Copy member ID"
                onClick={() => void handleCopy('id', memberId, 'member ID')}
              >
                {copiedKey === 'id' ? (
                  <CheckIcon width={14} height={14} />
                ) : (
                  <CopyIcon width={14} height={14} />
                )}
              </button>
            </div>

            <div className="pdetails-nickname-row">
              <label htmlFor="profile-nickname">Nickname:</label>
              <input
                id="profile-nickname"
                type="text"
                className="pdetails-nickname-input"
                placeholder="Please enter a nickname"
                value={details.nickname}
                onChange={(event) => updateField('nickname', event.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {isFetching ? (
        <p className="pdetails-status" role="status">
          Loading profile details...
        </p>
      ) : status ? (
        <p
          className={cn(
            'pdetails-status',
            status.isError && 'pdetails-status--error',
          )}
          role={status.isError ? 'alert' : 'status'}
        >
          {status.message}
        </p>
      ) : null}

      <div className="pdetails-grid">
        <section className="pdetails-card" aria-label="Basic information">
          <div>
            <label htmlFor="profile-display-name" className="pdetails-section-label">
              Display Name
            </label>
            <div className="pdetails-field pdetails-field--readonly">
              <span className="pdetails-field-icon">
                <UserIcon width={18} height={18} filled />
              </span>
              <input
                id="profile-display-name"
                type="text"
                className="pdetails-input"
                value={displayName}
                readOnly
              />
              <button
                type="button"
                className={cn(
                  'pdetails-inline-copy',
                  copiedKey === 'name' && 'pdetails-inline-copy--copied',
                )}
                aria-label="Copy display name"
                onClick={() =>
                  void handleCopy('name', displayName, 'display name')
                }
              >
                {copiedKey === 'name' ? (
                  <CheckIcon width={14} height={14} />
                ) : (
                  <CopyIcon width={14} height={14} />
                )}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="profile-phone" className="pdetails-section-label">
              Linked Phone Number
            </label>
            <div className="pdetails-field-wrap">
              <span className="pdetails-reward-badge">
                <GiftIcon width={10} height={10} />
                10-1,000
              </span>
              <div className="pdetails-field">
                <span className="pdetails-field-icon">
                  <DeviceIcon width={18} height={18} />
                </span>
                <input
                  id="profile-phone"
                  type="tel"
                  className="pdetails-input"
                  placeholder="+92 **033"
                  value={details.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="profile-dob" className="pdetails-section-label">
              <span>Date of birth</span>
              <span className="pdetails-label-hint">
                (Unchangeable once set)
              </span>
            </label>
            <div className="pdetails-field">
              <span className="pdetails-field-icon">
                <RecordsIcon width={18} height={18} />
              </span>
              <input
                id="profile-dob"
                type="date"
                className="pdetails-input"
                max={cutoff.iso}
                value={details.dateOfBirth}
                disabled={details.dobLocked}
                onChange={(event) =>
                  updateField('dateOfBirth', event.target.value)
                }
              />
            </div>
            <p className="pdetails-dob-note">
              You must be at least 18 years old (born on or before{' '}
              {cutoff.display}) to enter.
            </p>
          </div>
        </section>

        <section className="pdetails-card" aria-label="Third-Party Accounts">
          <p className="pdetails-section-label" style={{ marginBottom: 0 }}>
            Third-Party Accounts
          </p>

          <div className="pdetails-group-stack">
            <div className="pdetails-field-wrap">
              <span className="pdetails-reward-badge">
                <GiftIcon width={10} height={10} />
                10-1,000
              </span>
              <div className="pdetails-field">
                <WhatsAppIcon width={24} height={24} />
                <input
                  type="text"
                  className="pdetails-input"
                  placeholder="Enter your WhatsApp ID"
                  aria-label="WhatsApp ID"
                  value={details.whatsapp}
                  onChange={(event) =>
                    updateField('whatsapp', event.target.value)
                  }
                />
              </div>
            </div>

            <div className="pdetails-field-wrap">
              <span className="pdetails-reward-badge">
                <GiftIcon width={10} height={10} />
                10-1,000
              </span>
              <div className="pdetails-field">
                <FacebookIcon width={24} height={24} />
                <input
                  type="text"
                  className="pdetails-input"
                  placeholder="Please enter Facebook account"
                  aria-label="Facebook account"
                  value={details.facebook}
                  onChange={(event) =>
                    updateField('facebook', event.target.value)
                  }
                />
              </div>
            </div>

            <div className="pdetails-field-wrap">
              <span className="pdetails-reward-badge">
                <GiftIcon width={10} height={10} />
                10-1,000
              </span>
              <div className="pdetails-field">
                <TelegramIcon width={24} height={24} />
                <input
                  type="text"
                  className="pdetails-input"
                  placeholder="Enter Telegram account, e.g. @xxxx"
                  aria-label="Telegram account"
                  value={details.telegram}
                  onChange={(event) =>
                    updateField('telegram', event.target.value)
                  }
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="pdetails-actions">
        <Button
          variant="secondary"
          className="pdetails-action-btn"
          onClick={() => onNavigate(ROUTES.PROFILE)}
        >
          Back
        </Button>
        <Button type="submit" className="pdetails-action-btn" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </form>
  )
}
