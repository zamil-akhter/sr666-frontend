import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { toast } from 'react-toastify'
import {
  Button,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  CrownIcon,
  DeviceIcon,
  FacebookIcon,
  GiftIcon,
  GlobeIcon,
  InstagramIcon,
  LockIcon,
  MailIcon,
  MoonIcon,
  ProfileEditIcon,
  RecordsIcon,
  ShieldCheckIcon,
  SunIcon,
  TelegramIcon,
  UserIcon,
  WhatsAppIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import {
  DISPLAY_NAME_PREFERENCE,
  THEME_PREFERENCE,
  useAuth,
} from '@/features/auth'
import type {
  BackendThemePreference,
  BackendUser,
  DisplayNamePreference,
  UpdateMePayload,
} from '@/features/auth'
import { useTheme } from '@/hooks'
import type { ThemePreference, ThemeSchedule } from '@/hooks'
import { cn, copyToClipboard, formatPhone } from '@/utils'
import './ProfileDetails.css'

interface StoredProfileDetails {
  avatarIndex: number
  profilePic: string
  nickname: string
  email: string
  displayNamePreference: DisplayNamePreference
  phone: string
  whatsapp: string
  facebook: string
  telegram: string
  instagram: string
  dateOfBirth: string
  dobLocked: boolean
  themePreference: ThemePreference
  themeSchedule: ThemeSchedule
}

interface BackendSnapshot {
  email: string
  profilePic: string
  phone: string
  whatsapp: string
  facebook: string
  telegram: string
  instagram: string
  registerAs?: string
  createdAt?: string
  isPhoneVerified: boolean
  isEmailVerified: boolean
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #0d9488, #065f46)',
  'linear-gradient(135deg, #0284c7, #1e3a8a)',
  'linear-gradient(135deg, #7c3aed, #db2777)',
  'linear-gradient(135deg, #d97706, #b45309)',
] as const

const THEME_OPTIONS: ReadonlyArray<{
  value: ThemePreference
  label: string
  hint: string
}> = [
  { value: 'light', label: 'Light', hint: 'Always day' },
  { value: 'dark', label: 'Dark', hint: 'Always night' },
  { value: 'system', label: 'System', hint: 'Auto match' },
  { value: 'scheduled', label: 'Scheduled', hint: 'Time range' },
]

const STORAGE_KEY_PREFIX = 'sr666-profile-details:'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/
const DEFAULT_SCHEDULE: ThemeSchedule = { start: '22:00', end: '06:00' }

function formatIsoDate(value?: string): string {
  if (!value) return ''
  return value.length >= 10 ? value.slice(0, 10) : value
}

function formatReadableDate(value?: string): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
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

function toBackendTheme(pref: ThemePreference): BackendThemePreference {
  switch (pref) {
    case 'light':
      return THEME_PREFERENCE.LIGHT
    case 'dark':
      return THEME_PREFERENCE.DARK
    case 'scheduled':
      return THEME_PREFERENCE.SCHEDULED
    case 'system':
    default:
      return THEME_PREFERENCE.SYSTEM
  }
}

function fromBackendTheme(
  pref?: BackendThemePreference,
  fallback: ThemePreference = 'system',
): ThemePreference {
  switch (pref) {
    case THEME_PREFERENCE.LIGHT:
      return 'light'
    case THEME_PREFERENCE.DARK:
      return 'dark'
    case THEME_PREFERENCE.SCHEDULED:
      return 'scheduled'
    case THEME_PREFERENCE.SYSTEM:
      return 'system'
    default:
      return fallback
  }
}

function buildSnapshot(backendUser: BackendUser): BackendSnapshot {
  return {
    email: (backendUser.email ?? '').trim().toLowerCase(),
    profilePic: (backendUser.profilePic ?? '').trim(),
    phone: formatPhone(backendUser.countryCode, backendUser.phoneNumber),
    whatsapp: (backendUser.socialAccounts?.whatsapp ?? '').trim(),
    facebook: (backendUser.socialAccounts?.facebook ?? '').trim(),
    telegram: (backendUser.socialAccounts?.telegram ?? '').trim(),
    instagram: (backendUser.socialAccounts?.instagram ?? '').trim(),
    registerAs: backendUser.registerAs,
    createdAt: backendUser.createdAt,
    isPhoneVerified: Boolean(backendUser.isPhoneVerified),
    isEmailVerified: Boolean(backendUser.isEmailVerified),
  }
}

function isValidAvatarUrl(value: string): boolean {
  if (!value) return true
  return (
    value.startsWith('https://') ||
    value.startsWith('http://') ||
    value.startsWith('/')
  )
}

function loadStoredDetails(
  storageKey: string,
  fallbackTheme: ThemePreference,
  fallbackSchedule: ThemeSchedule,
): StoredProfileDetails {
  const defaults: StoredProfileDetails = {
    avatarIndex: 0,
    profilePic: '',
    nickname: '',
    email: '',
    displayNamePreference: DISPLAY_NAME_PREFERENCE.NICKNAME,
    phone: '',
    whatsapp: '',
    facebook: '',
    telegram: '',
    instagram: '',
    dateOfBirth: '',
    dobLocked: false,
    themePreference: fallbackTheme,
    themeSchedule: fallbackSchedule,
  }

  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Partial<StoredProfileDetails>
    const parsedEmail =
      typeof parsed.email === 'string' && parsed.email.includes('@')
        ? parsed.email
        : ''
    return {
      ...defaults,
      ...parsed,
      email: parsedEmail,
      themeSchedule:
        parsed.themeSchedule?.start && parsed.themeSchedule?.end
          ? parsed.themeSchedule
          : fallbackSchedule,
    }
  } catch {
    return defaults
  }
}

function renderThemeIcon(value: ThemePreference) {
  switch (value) {
    case 'light':
      return <SunIcon width={16} height={16} />
    case 'dark':
      return <MoonIcon width={16} height={16} />
    case 'scheduled':
      return <RecordsIcon width={16} height={16} />
    case 'system':
    default:
      return <DeviceIcon width={16} height={16} />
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
  const { preference: currentThemePref, schedule: currentThemeSchedule, setPreference } = useTheme()
  const memberId = user?.id ?? '—'
  const storageKey = `${STORAGE_KEY_PREFIX}${user?.id ?? 'guest'}`

  const [details, setDetails] = useState<StoredProfileDetails>(() =>
    loadStoredDetails(storageKey, currentThemePref, currentThemeSchedule),
  )
  const [snapshot, setSnapshot] = useState<BackendSnapshot>(() => {
    const fallbackEmail =
      user?.email && user.email.includes('@') ? user.email.trim().toLowerCase() : ''
    return {
      email: fallbackEmail,
      profilePic: '',
      phone: formatPhone(user?.countryCode, user?.phoneNumber),
      whatsapp: '',
      facebook: '',
      telegram: '',
      instagram: '',
      registerAs: user?.registerAs,
      createdAt: undefined,
      isPhoneVerified: Boolean(user?.isPhoneVerified),
      isEmailVerified: Boolean(user?.isEmailVerified),
    }
  })
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [isDisplayMenuOpen, setIsDisplayMenuOpen] = useState(false)
  const [isAvatarPanelOpen, setIsAvatarPanelOpen] = useState(false)
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null)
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
      Boolean(details.email.trim()),
      Boolean(details.phone.trim()),
      Boolean(details.dateOfBirth.trim()),
      Boolean(details.profilePic.trim()),
      Boolean(details.whatsapp.trim()),
      Boolean(details.facebook.trim()),
      Boolean(details.telegram.trim()),
      Boolean(details.instagram.trim()),
    ]
    const done = checks.filter(Boolean).length
    return {
      done,
      total: checks.length,
      percent: Math.round((done / checks.length) * 100),
    }
  }, [details])

  const displayName = selectedDisplayName
  const trimmedProfilePic = details.profilePic.trim()
  const avatarImgError = Boolean(trimmedProfilePic) && failedAvatarUrl === trimmedProfilePic
  const showAvatarImage =
    Boolean(trimmedProfilePic) &&
    isValidAvatarUrl(trimmedProfilePic) &&
    !avatarImgError

  const isPhoneReadOnly = Boolean(accessToken && snapshot.phone)
  const trimmedEmailInput = details.email.trim().toLowerCase()
  const emailBadge = useMemo(() => {
    if (!trimmedEmailInput) return { label: 'Unlinked', tone: 'muted' as const }
    if (snapshot.isEmailVerified && trimmedEmailInput === snapshot.email) {
      return { label: 'Verified', tone: 'success' as const }
    }
    return { label: 'Unverified', tone: 'warning' as const }
  }, [snapshot.email, snapshot.isEmailVerified, trimmedEmailInput])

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
        const nextSnapshot = buildSnapshot(backendUser)
        setSnapshot(nextSnapshot)

        setDetails((prev) => {
          const nextDetails: StoredProfileDetails = {
            ...prev,
            profilePic: backendUser.profilePic ?? prev.profilePic,
            nickname: backendUser.nickName ?? prev.nickname,
            email: backendUser.email ?? '',
            displayNamePreference:
              backendUser.displayNamePreference ??
              DISPLAY_NAME_PREFERENCE.NICKNAME,
            phone: nextSnapshot.phone || prev.phone,
            whatsapp: backendUser.socialAccounts?.whatsapp ?? prev.whatsapp,
            facebook: backendUser.socialAccounts?.facebook ?? prev.facebook,
            telegram: backendUser.socialAccounts?.telegram ?? prev.telegram,
            instagram: backendUser.socialAccounts?.instagram ?? prev.instagram,
            dateOfBirth: formattedDob || prev.dateOfBirth,
            dobLocked: Boolean(formattedDob || prev.dobLocked),
            themePreference: fromBackendTheme(
              backendUser.themePreference,
              prev.themePreference,
            ),
            themeSchedule:
              backendUser.themeSchedule?.start && backendUser.themeSchedule?.end
                ? backendUser.themeSchedule
                : prev.themeSchedule,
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
  const accountIdDisplay = user?.accountId?.trim() || 'Not assigned'
  const registerAsLabel =
    snapshot.registerAs === 'PHONE'
      ? 'Phone Number'
      : snapshot.registerAs === 'ACCOUNT'
        ? 'Account ID'
        : 'Demo Account'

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

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedNickname = details.nickname.trim()
    if (trimmedNickname && trimmedNickname.length < 2) {
      toast.error('Nickname must be at least 2 characters long.')
      return
    }

    const trimmedEmail = details.email.trim().toLowerCase()
    if (trimmedEmail && !EMAIL_PATTERN.test(trimmedEmail)) {
      toast.error('Please enter a valid email address.')
      return
    }

    const nextProfilePic = details.profilePic.trim()
    if (nextProfilePic.length > 500) {
      toast.error('Profile picture URL must not exceed 500 characters.')
      return
    }
    if (nextProfilePic && !isValidAvatarUrl(nextProfilePic)) {
      toast.error('Profile picture URL must start with https://, http://, or /.')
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

    const scheduleStart = details.themeSchedule.start || DEFAULT_SCHEDULE.start
    const scheduleEnd = details.themeSchedule.end || DEFAULT_SCHEDULE.end
    if (details.themePreference === 'scheduled') {
      if (!TIME_PATTERN.test(scheduleStart) || !TIME_PATTERN.test(scheduleEnd)) {
        toast.error('Please choose valid start and end times (HH:mm).')
        return
      }
    }

    if (!accessToken) {
      const nextDetails: StoredProfileDetails = {
        ...details,
        nickname: trimmedNickname,
        email: trimmedEmail,
        profilePic: nextProfilePic,
        dobLocked: Boolean(details.dobLocked || details.dateOfBirth),
        themeSchedule: { start: scheduleStart, end: scheduleEnd },
      }
      setDetails(nextDetails)
      setPreference(nextDetails.themePreference, nextDetails.themeSchedule)
      window.localStorage.setItem(storageKey, JSON.stringify(nextDetails))
      toast.success('Profile details saved locally (demo mode).')
      onNavigate(ROUTES.PROFILE)
      return
    }

    const socialAccounts: NonNullable<UpdateMePayload['socialAccounts']> = {}
    const whatsapp = details.whatsapp.trim()
    const facebook = details.facebook.trim()
    const telegram = details.telegram.trim()
    const instagram = details.instagram.trim()

    if (whatsapp || whatsapp !== snapshot.whatsapp) socialAccounts.whatsapp = whatsapp
    if (facebook || facebook !== snapshot.facebook) socialAccounts.facebook = facebook
    if (telegram || telegram !== snapshot.telegram) socialAccounts.telegram = telegram
    if (instagram || instagram !== snapshot.instagram) socialAccounts.instagram = instagram

    const payload: UpdateMePayload = {
      ...(trimmedNickname ? { nickName: trimmedNickname } : {}),
      ...(trimmedEmail && trimmedEmail !== snapshot.email
        ? { email: trimmedEmail }
        : {}),
      ...(nextProfilePic !== snapshot.profilePic
        ? { profilePic: nextProfilePic }
        : {}),
      displayNamePreference: details.displayNamePreference,
      themePreference: toBackendTheme(details.themePreference),
      themeSchedule: { start: scheduleStart, end: scheduleEnd },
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
        const nextSnapshot = buildSnapshot(updatedUser)
        const nextThemePref = fromBackendTheme(
          updatedUser.themePreference,
          details.themePreference,
        )
        const nextSchedule =
          updatedUser.themeSchedule?.start && updatedUser.themeSchedule?.end
            ? updatedUser.themeSchedule
            : { start: scheduleStart, end: scheduleEnd }

        setSnapshot(nextSnapshot)

        const nextDetails: StoredProfileDetails = {
          ...details,
          profilePic: updatedUser.profilePic ?? nextProfilePic,
          nickname: updatedUser.nickName ?? details.nickname,
          email: updatedUser.email ?? trimmedEmail,
          displayNamePreference:
            updatedUser.displayNamePreference ?? details.displayNamePreference,
          phone: nextSnapshot.phone || details.phone,
          whatsapp: updatedUser.socialAccounts?.whatsapp ?? '',
          facebook: updatedUser.socialAccounts?.facebook ?? '',
          telegram: updatedUser.socialAccounts?.telegram ?? '',
          instagram: updatedUser.socialAccounts?.instagram ?? '',
          dateOfBirth: formattedDob || details.dateOfBirth,
          dobLocked: Boolean(formattedDob || details.dobLocked),
          themePreference: nextThemePref,
          themeSchedule: nextSchedule,
        }
        setDetails(nextDetails)
        setPreference(nextThemePref, nextSchedule)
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
            Manage your account identity, contact details, linked socials, and display preferences.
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
            {[1, 2, 3, 4].map((card) => (
              <section key={card} className="pdetails-card pdetails-section-card">
                <div className="pdetails-card-head">
                  <span className="sk sk-box" style={{ width: 40, height: 40 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span className="sk sk-line sk-line--md" style={{ width: card % 2 === 1 ? '44%' : '50%' }} />
                    <span className="sk sk-line sk-line--xs" style={{ width: '70%' }} />
                  </div>
                </div>
                {card === 3 ? (
                  <div className="pdetails-theme-grid">
                    {[1, 2, 3, 4].map((t) => (
                      <span key={t} className="sk sk-box" style={{ height: 64 }} />
                    ))}
                  </div>
                ) : (
                  [1, 2, 3, 4].map((field) => (
                    <div key={field} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <span className="sk sk-line sk-line--xs" style={{ width: field === 1 ? 96 : 124 }} />
                      <span className="sk sk-field" />
                    </div>
                  ))
                )}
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
                >
                  {showAvatarImage ? (
                    <img
                      src={trimmedProfilePic}
                      alt="Profile avatar"
                      className="pdetails-avatar-img"
                      onError={() => setFailedAvatarUrl(trimmedProfilePic)}
                    />
                  ) : (
                    <span aria-hidden="true">{avatarInitial}</span>
                  )}
                </div>
                <button
                  type="button"
                  className="pdetails-avatar-edit"
                  aria-label="Edit avatar and photo"
                  aria-expanded={isAvatarPanelOpen}
                  title="Edit avatar and photo"
                  onClick={() => setIsAvatarPanelOpen((prev) => !prev)}
                >
                  {isAvatarPanelOpen ? (
                    <CloseIcon width={13} height={13} />
                  ) : (
                    <ProfileEditIcon width={13} height={13} />
                  )}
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

            {isAvatarPanelOpen ? (
              <div className="pdetails-avatar-panel" aria-label="Avatar customization">
                <div className="pdetails-avatar-swatches-col">
                  <span className="pdetails-panel-label">Avatar Color</span>
                  <div className="pdetails-swatch-row">
                    {AVATAR_GRADIENTS.map((gradient, idx) => {
                      const isActive = details.avatarIndex % AVATAR_GRADIENTS.length === idx
                      return (
                        <button
                          key={gradient}
                          type="button"
                          className={cn(
                            'pdetails-swatch',
                            isActive && 'pdetails-swatch--active',
                          )}
                          style={{ background: gradient }}
                          aria-label={`Select avatar theme ${idx + 1}`}
                          aria-pressed={isActive}
                          onClick={() => updateField('avatarIndex', idx)}
                        >
                          {isActive ? <CheckIcon width={14} height={14} /> : null}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="pdetails-avatar-url-col">
                  <label htmlFor="profile-pic-url" className="pdetails-panel-label">
                    Profile Picture URL
                    <span className="pdetails-label-hint">(Optional)</span>
                  </label>
                  <div className="pdetails-field pdetails-field--compact">
                    <span className="pdetails-field-icon">
                      <GlobeIcon width={16} height={16} />
                    </span>
                    <input
                      id="profile-pic-url"
                      type="url"
                      className="pdetails-input"
                      placeholder="https://example.com/avatar.png"
                      value={details.profilePic}
                      onChange={(event) => updateField('profilePic', event.target.value)}
                    />
                    {details.profilePic ? (
                      <button
                        type="button"
                        className="pdetails-inline-clear"
                        aria-label="Clear profile picture URL"
                        title="Clear URL"
                        onClick={() => updateField('profilePic', '')}
                      >
                        <CloseIcon width={13} height={13} />
                      </button>
                    ) : null}
                  </div>
                  {trimmedProfilePic && avatarImgError ? (
                    <span className="pdetails-field-hint pdetails-field-hint--warn">
                      Could not load image preview — check the URL.
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}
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
                    Choose how your name, email, and core profile info appear.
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
                <label htmlFor="profile-email" className="pdetails-section-label">
                  <span>Email Address</span>
                  <span
                    className={cn(
                      'pdetails-status-pill',
                      emailBadge.tone === 'success' && 'pdetails-status-pill--success',
                      emailBadge.tone === 'warning' && 'pdetails-status-pill--warning',
                    )}
                  >
                    {emailBadge.label}
                  </span>
                </label>
                <div className="pdetails-field">
                  <span className="pdetails-field-icon">
                    <MailIcon width={17} height={17} />
                  </span>
                  <input
                    id="profile-email"
                    type="email"
                    className="pdetails-input"
                    placeholder="Enter your email address"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={details.email}
                    onChange={(event) => updateField('email', event.target.value)}
                  />
                </div>
                {snapshot.email &&
                trimmedEmailInput &&
                trimmedEmailInput !== snapshot.email &&
                snapshot.isEmailVerified ? (
                  <span className="pdetails-field-hint pdetails-field-hint--warn">
                    Changing your email will reset its verification status.
                  </span>
                ) : null}
              </div>

              <div>
                <label htmlFor="profile-phone" className="pdetails-section-label">
                  <span>Linked Phone Number</span>
                  {isPhoneReadOnly ? (
                    <span className="pdetails-locked-pill">
                      <LockIcon width={11} height={11} />
                      Linked
                    </span>
                  ) : null}
                </label>
                <div className="pdetails-field-wrap">
                  <span className="pdetails-reward-badge">
                    <GiftIcon width={10} height={10} />
                    10-1,000
                  </span>
                  <div
                    className={cn(
                      'pdetails-field',
                      isPhoneReadOnly && 'pdetails-field--readonly',
                    )}
                  >
                    <span className="pdetails-field-icon">
                      <DeviceIcon width={17} height={17} />
                    </span>
                    <input
                      id="profile-phone"
                      type="tel"
                      className="pdetails-input"
                      placeholder="+92-**033"
                      value={details.phone}
                      readOnly={isPhoneReadOnly}
                      disabled={isPhoneReadOnly}
                      onChange={(event) => updateField('phone', event.target.value)}
                    />
                  </div>
                </div>
                {isPhoneReadOnly ? (
                  <span className="pdetails-field-hint">
                    Phone updates are managed in{' '}
                    <button
                      type="button"
                      className="pdetails-inline-link"
                      onClick={() => onNavigate(ROUTES.SECURITY)}
                    >
                      Security Center
                    </button>
                    .
                  </span>
                ) : null}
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

                <div className="pdetails-social-item">
                  <label htmlFor="profile-instagram" className="pdetails-section-label">
                    <span>Instagram</span>
                    <span className="pdetails-label-hint">(Optional)</span>
                  </label>
                  <div className="pdetails-field">
                    <InstagramIcon width={24} height={24} />
                    <input
                      id="profile-instagram"
                      type="text"
                      className="pdetails-input"
                      placeholder="Enter Instagram username"
                      aria-label="Instagram username"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      value={details.instagram}
                      onChange={(event) =>
                        updateField('instagram', event.target.value.toLowerCase())
                      }
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Appearance & Theme Preference Card */}
            <section className="pdetails-card pdetails-section-card" aria-label="Appearance preferences">
              <div className="pdetails-card-head">
                <span className="pdetails-card-icon" aria-hidden="true">
                  <MoonIcon width={18} height={18} />
                </span>
                <div>
                  <h2 className="pdetails-card-title">Appearance & Theme</h2>
                  <p className="pdetails-card-sub">
                    Sync your day/night mode preference across devices.
                  </p>
                </div>
              </div>

              <div className="pdetails-theme-grid" role="radiogroup" aria-label="Theme preference">
                {THEME_OPTIONS.map((option) => {
                  const isSelected = details.themePreference === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={cn(
                        'pdetails-theme-option',
                        isSelected && 'pdetails-theme-option--active',
                      )}
                      onClick={() => updateField('themePreference', option.value)}
                    >
                      <span className="pdetails-theme-icon" aria-hidden="true">
                        {renderThemeIcon(option.value)}
                      </span>
                      <span className="pdetails-theme-label">{option.label}</span>
                      <span className="pdetails-theme-hint">{option.hint}</span>
                    </button>
                  )
                })}
              </div>

              {details.themePreference === 'scheduled' ? (
                <div className="pdetails-schedule-grid">
                  <div>
                    <label htmlFor="profile-theme-start" className="pdetails-section-label">
                      Dark Mode Start
                    </label>
                    <div className="pdetails-field pdetails-field--compact">
                      <input
                        id="profile-theme-start"
                        type="time"
                        className="pdetails-input"
                        value={details.themeSchedule.start}
                        onChange={(event) =>
                          updateField('themeSchedule', {
                            ...details.themeSchedule,
                            start: event.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="profile-theme-end" className="pdetails-section-label">
                      Dark Mode End
                    </label>
                    <div className="pdetails-field pdetails-field--compact">
                      <input
                        id="profile-theme-end"
                        type="time"
                        className="pdetails-input"
                        value={details.themeSchedule.end}
                        onChange={(event) =>
                          updateField('themeSchedule', {
                            ...details.themeSchedule,
                            end: event.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              <span className="pdetails-field-hint">
                Selected theme applies immediately when you click Save Changes.
              </span>
            </section>

            {/* Account Overview (Read-Only) Card */}
            <section className="pdetails-card pdetails-section-card" aria-label="Account overview">
              <div className="pdetails-card-head">
                <span className="pdetails-card-icon" aria-hidden="true">
                  <ShieldCheckIcon width={18} height={18} />
                </span>
                <div>
                  <h2 className="pdetails-card-title">Account Overview</h2>
                  <p className="pdetails-card-sub">
                    Read-only registration and verification status details.
                  </p>
                </div>
              </div>

              <div className="pdetails-info-list">
                <div className="pdetails-info-row">
                  <span className="pdetails-info-label">Account ID</span>
                  <span className="pdetails-info-value-wrap">
                    <span className="pdetails-info-value pdetails-info-mono">
                      {accountIdDisplay}
                    </span>
                    {user?.accountId ? (
                      <button
                        type="button"
                        className={cn(
                          'pdetails-inline-copy',
                          copiedKey === 'accountId' && 'pdetails-inline-copy--copied',
                        )}
                        aria-label="Copy account ID"
                        title="Copy account ID"
                        onClick={() =>
                          void handleCopy('accountId', user.accountId ?? '', 'account ID')
                        }
                      >
                        {copiedKey === 'accountId' ? (
                          <CheckIcon width={13} height={13} />
                        ) : (
                          <CopyIcon width={13} height={13} />
                        )}
                      </button>
                    ) : null}
                  </span>
                </div>

                <div className="pdetails-info-row">
                  <span className="pdetails-info-label">Registered Via</span>
                  <span className="pdetails-info-value">{registerAsLabel}</span>
                </div>

                <div className="pdetails-info-row">
                  <span className="pdetails-info-label">Phone Verification</span>
                  <span
                    className={cn(
                      'pdetails-status-pill',
                      snapshot.isPhoneVerified
                        ? 'pdetails-status-pill--success'
                        : 'pdetails-status-pill--warning',
                    )}
                  >
                    {snapshot.isPhoneVerified ? 'Verified' : 'Pending'}
                  </span>
                </div>

                <div className="pdetails-info-row">
                  <span className="pdetails-info-label">Email Verification</span>
                  <span
                    className={cn(
                      'pdetails-status-pill',
                      emailBadge.tone === 'success' && 'pdetails-status-pill--success',
                      emailBadge.tone === 'warning' && 'pdetails-status-pill--warning',
                    )}
                  >
                    {emailBadge.label}
                  </span>
                </div>

                <div className="pdetails-info-row">
                  <span className="pdetails-info-label">Member Since</span>
                  <span className="pdetails-info-value">
                    {formatReadableDate(snapshot.createdAt)}
                  </span>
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
