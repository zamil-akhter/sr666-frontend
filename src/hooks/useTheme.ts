import { useCallback, useSyncExternalStore } from 'react'

export type ThemeMode = 'light' | 'dark'
export type ThemePreference = 'light' | 'dark' | 'system' | 'scheduled'

export interface ThemeSchedule {
  start: string
  end: string
}

interface ThemeState {
  preference: ThemePreference
  schedule: ThemeSchedule
  resolvedTheme: ThemeMode
}

const PREFERENCE_KEY = 'app-theme-preference'
const SCHEDULE_KEY = 'app-theme-schedule'
const DEFAULT_SCHEDULE: ThemeSchedule = { start: '22:00', end: '06:00' }

const listeners = new Set<() => void>()
let scheduledTimerId: number | null = null
let systemMediaQuery: MediaQueryList | null = null

function getSystemTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function parseMinutes(time: string): number {
  const [hoursStr, minutesStr] = time.split(':')
  const hours = Number(hoursStr)
  const minutes = Number(minutesStr)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return 0
  return hours * 60 + minutes
}

function isWithinSchedule(schedule: ThemeSchedule, now = new Date()): boolean {
  const current = now.getHours() * 60 + now.getMinutes()
  const start = parseMinutes(schedule.start)
  const end = parseMinutes(schedule.end)

  if (start === end) return false
  // Handle overnight ranges such as 22:00 -> 06:00.
  if (start > end) {
    return current >= start || current < end
  }
  return current >= start && current < end
}

function readStoredPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system'
  const stored = window.localStorage.getItem(PREFERENCE_KEY)
  if (
    stored === 'light' ||
    stored === 'dark' ||
    stored === 'system' ||
    stored === 'scheduled'
  ) {
    return stored
  }
  // Support legacy single-mode storage key if present.
  const legacy = window.localStorage.getItem('app-theme')
  if (legacy === 'light' || legacy === 'dark') {
    return legacy
  }
  return 'system'
}

function readStoredSchedule(): ThemeSchedule {
  if (typeof window === 'undefined') return DEFAULT_SCHEDULE
  const raw = window.localStorage.getItem(SCHEDULE_KEY)
  if (!raw) return DEFAULT_SCHEDULE
  try {
    const parsed = JSON.parse(raw) as Partial<ThemeSchedule>
    if (typeof parsed.start === 'string' && typeof parsed.end === 'string') {
      return { start: parsed.start, end: parsed.end }
    }
  } catch {
    // Ignore malformed storage values and fall back to defaults.
  }
  return DEFAULT_SCHEDULE
}

function resolveTheme(
  preference: ThemePreference,
  schedule: ThemeSchedule,
): ThemeMode {
  if (preference === 'light') return 'light'
  if (preference === 'dark') return 'dark'
  if (preference === 'scheduled') {
    return isWithinSchedule(schedule) ? 'dark' : 'light'
  }
  return getSystemTheme()
}

function applyTheme(mode: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = mode
  }
}

let currentState: ThemeState = {
  preference: readStoredPreference(),
  schedule: readStoredSchedule(),
  resolvedTheme: 'light',
}
currentState = {
  ...currentState,
  resolvedTheme: resolveTheme(currentState.preference, currentState.schedule),
}
applyTheme(currentState.resolvedTheme)

function notifyListeners(): void {
  listeners.forEach((listener) => listener())
}

function refreshResolvedTheme(): void {
  const nextResolved = resolveTheme(
    currentState.preference,
    currentState.schedule,
  )
  if (nextResolved !== currentState.resolvedTheme) {
    currentState = { ...currentState, resolvedTheme: nextResolved }
    applyTheme(nextResolved)
    notifyListeners()
  }
}

function syncBackgroundWatchers(): void {
  if (typeof window === 'undefined') return

  if (scheduledTimerId !== null) {
    window.clearInterval(scheduledTimerId)
    scheduledTimerId = null
  }
  if (currentState.preference === 'scheduled') {
    scheduledTimerId = window.setInterval(refreshResolvedTheme, 60_000)
  }

  if (!systemMediaQuery) {
    systemMediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    systemMediaQuery.addEventListener('change', () => {
      if (currentState.preference === 'system') {
        refreshResolvedTheme()
      }
    })
  }
}

syncBackgroundWatchers()

function getSnapshot(): ThemeState {
  return currentState
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * Manages light, dark, system-following, and scheduled theme preferences.
 */
export function useTheme() {
  const state = useSyncExternalStore(
    subscribe,
    getSnapshot,
    (): ThemeState => currentState,
  )

  const setPreference = useCallback(
    (preference: ThemePreference, nextSchedule?: ThemeSchedule) => {
      const schedule = nextSchedule ?? currentState.schedule
      const resolvedTheme = resolveTheme(preference, schedule)

      currentState = { preference, schedule, resolvedTheme }
      applyTheme(resolvedTheme)

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(PREFERENCE_KEY, preference)
        window.localStorage.setItem(SCHEDULE_KEY, JSON.stringify(schedule))
      }

      syncBackgroundWatchers()
      notifyListeners()
    },
    [],
  )

  const toggleTheme = useCallback(() => {
    setPreference(currentState.resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [setPreference])

  return {
    theme: state.resolvedTheme,
    isDark: state.resolvedTheme === 'dark',
    preference: state.preference,
    schedule: state.schedule,
    setPreference,
    toggleTheme,
  }
}
