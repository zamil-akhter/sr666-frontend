import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { toast } from 'react-toastify'
import {
  Button,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  CrownIcon,
  DeviceIcon,
  FacebookIcon,
  GiftIcon,
  GlobeIcon,
  LockIcon,
  ProfileEditIcon,
  RecordsIcon,
  TelegramIcon,
  UserIcon,
  WhatsAppIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { DISPLAY_NAME_PREFERENCE, useAuth } from '@/features/auth'
import type { DisplayNamePreference, UpdateMePayload } from '@/features/auth'
import { cn, copyToClipboard, formatPhone } from '@/utils'
import './ProfileDetails.css'

interface StoredProfileDetails {
  avatarIndex: number
  nickname: string
  displayNamePreference: DisplayNamePreference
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
    displayNamePreference: DISPLAY_NAME_PREFERENCE.NICKNAME,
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
  const memberId = user?.id ?? '—'
  const storageKey = `${STORAGE_KEY_PREFIX}${user?.id ?? 'guest'}`

  const [details, setDetails] = useState<StoredProfileDetails>(() =>
    loadStoredDetails(storageKey),
  )
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [isDisplayMenuOpen, setIsDisplayMenuOpen] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const displayDropdownRef = useRef<HTMLDivElement | null>(null)

  const displayNameOptions = useMemo(() => {
    const phoneValue = details.phone.trim()
    const accountIdValue = user?.accountId?.trim() ?? ''
    const nicknameValue = details.nickname.trim()

    return [
      {
        value: DISPLAY_NAME_PREFERENCE.NICKNAME,
        label: 'Nickname (Default)',
        preview: nicknameValue || 'Not set yet',
        available: true,
      },
      {
        value: DISPLAY_NAME_PREFERENCE.ID,
        label: 'User ID (_id)',
        preview: memberId,
        available: Boolean(user?.id),
      },
      {
        value: DISPLAY_NAME_PREFERENCE.PHONE,
        label: 'Phone Number',
        preview: phoneValue || 'Not linked',
        available: Boolean(phoneValue),
      },
      {
        value: DISPLAY_NAME_PREFERENCE.ACCOUNT_ID,
        label: 'Account ID',
        preview: accountIdValue || 'Not linked',
        available: Boolean(accountIdValue),
      },
    ] as const
  }, [details.nickname, details.phone, memberId, user?.accountId, user?.id])

  const selectedDisplayName = useMemo(() => {
    const phoneValue = details.phone.trim()
    const accountIdValue = user?.accountId?.trim() ?? ''
    const nicknameValue = details.nickname.trim()
    const fallback =
      nicknameValue || accountIdValue || phoneValue || user?.name || 'SR666 Member'

    switch (details.displayNamePreference) {
      case DISPLAY_NAME_PREFERENCE.ID:
        return memberId
      case DISPLAY_NAME_PREFERENCE.PHONE:
        return phoneValue || fallback
      case DISPLAY_NAME_PREFERENCE.ACCOUNT_ID:
        return accountIdValue || fallback
      case DISPLAY_NAME_PREFERENCE.NICKNAME:
      default:
        return nicknameValue || fallback
    }
  }, [
    details.displayNamePreference,
    details.nickname,
    details.phone,
    memberId,
    user?.accountId,
    user?.name,
  ])

  const completionStats = useMemo(() => {
    const checks = [
      Boolean(details.nickname.trim()),
      Boolean(details.phone.trim()),
      Boolean(details.dateOfBirth.trim()),
      Boolean(details.whatsapp.trim()),
      Boolean(details.facebook.trim()),
      Boolean(details.telegram.trim()),
    ]
    const done = checks.filter(Boolean).length
    return {
      done,
      total: checks.length,
      percent: Math.round((done / checks.length) * 100),
    }
  }, [details])

  const displayName = selectedDisplayName

  useEffect(() => {
    if (!isDisplayMenuOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (
        displayDropdownRef.current &&
        !displayDropdownRef.current.contains(event.target as Node)
      ) {
        setIsDisplayMenuOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsDisplayMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isDisplayMenuOpen])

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
        const formattedPhone = formatPhone(
          backendUser.countryCode,
          backendUser.phoneNumber,
        )

        setDetails((prev) => {
          const nextDetails: StoredProfileDetails = {
            ...prev,
            nickname: backendUser.nickName ?? prev.nickname,
            displayNamePreference:
              backendUser.displayNamePreference ??
              DISPLAY_NAME_PREFERENCE.NICKNAME,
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
        toast.error(extractErrorMessage(err, 'Failed to load profile details.'))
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
  }

  async function handleCopy(key: string, value: string, label: string) {
    const success = await copyToClipboard(value)
    if (success) {
      setCopiedKey(key)
      toast.success(`Copied ${label} to clipboard.`)
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev))
      }, 1800)
    } else {
      toast.error(`Could not copy ${label}. Please try again.`)
    }
  }

  function handleCycleAvatar() {
    updateField('avatarIndex', (details.avatarIndex + 1) % AVATAR_GRADIENTS.length)
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedNickname = details.nickname.trim()
    if (trimmedNickname && trimmedNickname.length < 2) {
      toast.error('Nickname must be at least 2 characters long.')
      return
    }

    if (details.dateOfBirth && !details.dobLocked) {
      if (details.dateOfBirth > cutoff.iso) {
        toast.error(
          `You must be at least 18 years old (born on or before ${cutoff.display}).`,
        )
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
      toast.success('Profile details saved locally (demo mode).')
      onNavigate(ROUTES.PROFILE)
      return
    }

    const socialAccounts: NonNullable<UpdateMePayload['socialAccounts']> = {}
    if (details.whatsapp.trim()) socialAccounts.whatsapp = details.whatsapp.trim()
    if (details.facebook.trim()) socialAccounts.facebook = details.facebook.trim()
    if (details.telegram.trim()) socialAccounts.telegram = details.telegram.trim()

    const payload: UpdateMePayload = {
      ...(trimmedNickname ? { nickName: trimmedNickname } : {}),
      displayNamePreference: details.displayNamePreference,
      ...(!details.dobLocked && details.dateOfBirth
        ? { dateOfBirth: details.dateOfBirth }
        : {}),
      ...(Object.keys(socialAccounts).length > 0 ? { socialAccounts } : {}),
    }

    setIsSaving(true)
    try {
      const updatedUser = await updateUser(payload)
      if (updatedUser) {
        const formattedDob = formatIsoDate(updatedUser.dateOfBirth)
        const formattedPhone = formatPhone(
          updatedUser.countryCode,
          updatedUser.phoneNumber,
        )
        const nextDetails: StoredProfileDetails = {
          ...details,
          nickname: updatedUser.nickName ?? details.nickname,
          displayNamePreference:
            updatedUser.displayNamePreference ?? details.displayNamePreference,
          phone: formattedPhone || details.phone,
          whatsapp: updatedUser.socialAccounts?.whatsapp ?? details.whatsapp,
          facebook: updatedUser.socialAccounts?.facebook ?? details.facebook,
          telegram: updatedUser.socialAccounts?.telegram ?? details.telegram,
          dateOfBirth: formattedDob || details.dateOfBirth,
          dobLocked: Boolean(formattedDob || details.dobLocked),
        }
        setDetails(nextDetails)
        window.localStorage.setItem(storageKey, JSON.stringify(nextDetails))
        toast.success('Profile details saved successfully.')
        onNavigate(ROUTES.PROFILE)
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save profile details.'))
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
        <h1 className="pdetails-mobile-title">Profile Details</h1>
      </div>

      <div className="pdetails-desktop-head">
        <div>
          <h1 className="pdetails-desktop-title">Profile Details</h1>
          <p className="pdetails-desktop-sub">
            Manage your account identity, contact details, and connected social profiles.
          </p>
        </div>
      </div>

      {isFetching ? (
        <div
          className="pdetails-skeleton-shell"
          aria-label="Loading profile details"
          aria-busy="true"
        >
          <section className="pdetails-card pdetails-hero-card" aria-hidden="true">
            <div className="pdetails-hero-accent" />
            <div className="pdetails-hero">
              <span className="sk sk-circle" style={{ width: 76, height: 76 }} />
              <div className="pdetails-identity-meta">
                <div className="pdetails-id-row">
                  <span className="sk sk-pill" style={{ width: 64, height: 24 }} />
                  <span className="sk sk-pill" style={{ width: 184, height: 28 }} />
                </div>
                <div className="pdetails-nickname-field">
                  <span className="sk sk-line sk-line--xs" style={{ width: 72 }} />
                  <span className="sk sk-field" style={{ height: 42 }} />
                </div>
              </div>
              <div className="pdetails-completion-box">
                <div className="pdetails-completion-head">
                  <span className="sk sk-line sk-line--xs" style={{ width: 112 }} />
                  <span className="sk sk-line sk-line--xs" style={{ width: 34 }} />
                </div>
                <span className="sk sk-pill" style={{ width: '100%', height: 7 }} />
                <span className="sk sk-line sk-line--xs" style={{ width: 132 }} />
              </div>
            </div>
          </section>

          <div className="pdetails-grid" aria-hidden="true">
            {[1, 2].map((card) => (
              <section key={card} className="pdetails-card pdetails-section-card">
                <div className="pdetails-card-head">
                  <span className="sk sk-box" style={{ width: 40, height: 40 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span className="sk sk-line sk-line--md" style={{ width: card === 1 ? '44%' : '50%' }} />
                    <span className="sk sk-line sk-line--xs" style={{ width: card === 1 ? '72%' : '68%' }} />
                  </div>
                </div>
                {[1, 2, 3].map((field) => (
                  <div key={field} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span className="sk sk-line sk-line--xs" style={{ width: field === 1 ? 96 : 124 }} />
                    <span className="sk sk-field" />
                  </div>
                ))}
              </section>
            ))}
          </div>

          <div className="pdetails-actions-bar" aria-hidden="true">
            <div className="pdetails-actions">
              <span className="sk sk-btn" style={{ height: 44 }} />
              <span className="sk sk-btn" style={{ height: 44 }} />
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Identity Hero Card */}
      <section className="pdetails-card pdetails-hero-card" aria-label="Account identity">
        <div className="pdetails-hero-accent" aria-hidden="true" />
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
              title="Change avatar color"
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
              <span className="pdetails-id-pill">
                <span className="pdetails-id-text">ID: {memberId}</span>
                <button
                  type="button"
                  className={cn(
                    'pdetails-inline-copy',
                    copiedKey === 'id' && 'pdetails-inline-copy--copied',
                  )}
                  aria-label="Copy member ID"
                  title="Copy member ID"
                  onClick={() => void handleCopy('id', memberId, 'member ID')}
                >
                  {copiedKey === 'id' ? (
                    <CheckIcon width={13} height={13} />
                  ) : (
                    <CopyIcon width={13} height={13} />
                  )}
                </button>
              </span>
            </div>

            <div className="pdetails-nickname-field">
              <label htmlFor="profile-nickname" className="pdetails-nickname-label">
                Nickname
              </label>
              <input
                id="profile-nickname"
                type="text"
                className="pdetails-nickname-input"
                placeholder="Enter your nickname"
                value={details.nickname}
                onChange={(event) => updateField('nickname', event.target.value)}
              />
            </div>
          </div>

          <div className="pdetails-completion-box" aria-label="Profile completion">
            <div className="pdetails-completion-head">
              <span className="pdetails-completion-label">Profile Completion</span>
              <span className="pdetails-completion-pct">{completionStats.percent}%</span>
            </div>
            <div className="pdetails-completion-track">
              <div
                className="pdetails-completion-fill"
                style={{ width: `${completionStats.percent}%` }}
              />
            </div>
            <span className="pdetails-completion-meta">
              {completionStats.done} of {completionStats.total} details completed
            </span>
          </div>
        </div>
      </section>

      <div className="pdetails-grid">
        {/* Basic Information Card */}
        <section className="pdetails-card pdetails-section-card" aria-label="Basic information">
          <div className="pdetails-card-head">
            <span className="pdetails-card-icon" aria-hidden="true">
              <UserIcon width={18} height={18} filled />
            </span>
            <div>
              <h2 className="pdetails-card-title">Basic Information</h2>
              <p className="pdetails-card-sub">
                Choose how your profile name appears across SR666.
              </p>
            </div>
          </div>

          <div ref={displayDropdownRef}>
            <span className="pdetails-section-label">Display Name</span>
            <div className="pdetails-select-wrap">
              <div
                className={cn(
                  'pdetails-select-trigger',
                  isDisplayMenuOpen && 'pdetails-select-trigger--open',
                )}
              >
                <button
                  type="button"
                  className="pdetails-select-main"
                  aria-haspopup="listbox"
                  aria-expanded={isDisplayMenuOpen}
                  onClick={() => setIsDisplayMenuOpen((prev) => !prev)}
                >
                  <span className="pdetails-field-icon">
                    <UserIcon width={17} height={17} filled />
                  </span>
                  <span className="pdetails-select-value">{displayName}</span>
                  <ChevronRightIcon
                    width={16}
                    height={16}
                    className={cn(
                      'pdetails-select-chevron',
                      isDisplayMenuOpen && 'pdetails-select-chevron--open',
                    )}
                  />
                </button>
                <button
                  type="button"
                  className={cn(
                    'pdetails-inline-copy',
                    copiedKey === 'name' && 'pdetails-inline-copy--copied',
                  )}
                  aria-label="Copy display name"
                  title="Copy display name"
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

              {isDisplayMenuOpen ? (
                <ul
                  className="pdetails-dropdown"
                  role="listbox"
                  aria-label="Choose what to show as Display Name"
                >
                  {displayNameOptions.map((option) => {
                    const isSelected =
                      details.displayNamePreference === option.value
                    return (
                      <li
                        key={option.value}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <button
                          type="button"
                          disabled={!option.available}
                          className={cn(
                            'pdetails-option',
                            isSelected && 'pdetails-option--selected',
                          )}
                          onClick={() => {
                            updateField('displayNamePreference', option.value)
                            setIsDisplayMenuOpen(false)
                          }}
                        >
                          <span className="pdetails-option-meta">
                            <span className="pdetails-option-label">
                              {option.label}
                            </span>
                            <span className="pdetails-option-preview">
                              {option.preview}
                            </span>
                          </span>
                          {isSelected ? <CheckIcon width={16} height={16} /> : null}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              ) : null}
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
                  <DeviceIcon width={17} height={17} />
                </span>
                <input
                  id="profile-phone"
                  type="tel"
                  className="pdetails-input"
                  placeholder="+92-**033"
                  value={details.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="profile-dob" className="pdetails-section-label">
              <span>Date of Birth</span>
              {details.dobLocked ? (
                <span className="pdetails-locked-pill">
                  <LockIcon width={11} height={11} />
                  Locked
                </span>
              ) : (
                <span className="pdetails-label-hint">
                  (Unchangeable once set)
                </span>
              )}
            </label>
            <div className={cn('pdetails-field', details.dobLocked && 'pdetails-field--readonly')}>
              <span className="pdetails-field-icon">
                <RecordsIcon width={17} height={17} />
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

        {/* Third-Party Accounts Card */}
        <section className="pdetails-card pdetails-section-card" aria-label="Third-Party Accounts">
          <div className="pdetails-card-head">
            <span className="pdetails-card-icon" aria-hidden="true">
              <GlobeIcon width={18} height={18} />
            </span>
            <div>
              <h2 className="pdetails-card-title">Third-Party Accounts</h2>
              <p className="pdetails-card-sub">
                Link your social accounts to stay connected with support and offers.
              </p>
            </div>
          </div>

          <div className="pdetails-group-stack">
            <div className="pdetails-social-item">
              <label htmlFor="profile-whatsapp" className="pdetails-section-label">
                WhatsApp
              </label>
              <div className="pdetails-field-wrap">
                <span className="pdetails-reward-badge">
                  <GiftIcon width={10} height={10} />
                  10-1,000
                </span>
                <div className="pdetails-field">
                  <WhatsAppIcon width={24} height={24} />
                  <input
                    id="profile-whatsapp"
                    type="text"
                    className="pdetails-input"
                    placeholder="Enter your WhatsApp ID"
                    aria-label="WhatsApp ID"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={details.whatsapp}
                    onChange={(event) =>
                      updateField('whatsapp', event.target.value.toLowerCase())
                    }
                  />
                </div>
              </div>
            </div>

            <div className="pdetails-social-item">
              <label htmlFor="profile-facebook" className="pdetails-section-label">
                Facebook
              </label>
              <div className="pdetails-field-wrap">
                <span className="pdetails-reward-badge">
                  <GiftIcon width={10} height={10} />
                  10-1,000
                </span>
                <div className="pdetails-field">
                  <FacebookIcon width={24} height={24} />
                  <input
                    id="profile-facebook"
                    type="text"
                    className="pdetails-input"
                    placeholder="Please enter Facebook account"
                    aria-label="Facebook account"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={details.facebook}
                    onChange={(event) =>
                      updateField('facebook', event.target.value.toLowerCase())
                    }
                  />
                </div>
              </div>
            </div>

            <div className="pdetails-social-item">
              <label htmlFor="profile-telegram" className="pdetails-section-label">
                Telegram
              </label>
              <div className="pdetails-field-wrap">
                <span className="pdetails-reward-badge">
                  <GiftIcon width={10} height={10} />
                  10-1,000
                </span>
                <div className="pdetails-field">
                  <TelegramIcon width={24} height={24} />
                  <input
                    id="profile-telegram"
                    type="text"
                    className="pdetails-input"
                    placeholder="Enter Telegram account, e.g. @xxxx"
                    aria-label="Telegram account"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={details.telegram}
                    onChange={(event) =>
                      updateField('telegram', event.target.value.toLowerCase())
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="pdetails-actions-bar">
        <div className="pdetails-actions">
          <Button
            variant="secondary"
            className="pdetails-action-btn"
            onClick={() => onNavigate(ROUTES.PROFILE)}
          >
            Back
          </Button>
          <Button type="submit" className="pdetails-action-btn" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
        </>
      )}
    </form>
  )
}
