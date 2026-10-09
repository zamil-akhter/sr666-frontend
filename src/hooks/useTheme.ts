import { useCallback, useSyncExternalStore } from 'react'

export type ThemeMode = 'light' | 'dark'

const THEME_STORAGE_KEY = 'app-theme'
const listeners = new Set<() => void>()

function getSystemTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getStoredTheme(): ThemeMode | null {
  if (typeof window === 'undefined') return null
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
  return stored === 'dark' || stored === 'light' ? stored : null
}

function applyTheme(theme: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme
  }
}

function getSnapshot(): ThemeMode {
  if (typeof document !== 'undefined') {
    const active = document.documentElement.dataset.theme
    if (active === 'dark' || active === 'light') return active
  }
  return getStoredTheme() ?? getSystemTheme()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// Apply persisted theme immediately when the module loads.
const initialStored = getStoredTheme()
if (initialStored) {
  applyTheme(initialStored)
}

/**
 * Manages the active light/dark color theme synchronized across components.
 */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, (): ThemeMode => 'light')

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    applyTheme(nextTheme)
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    listeners.forEach((listener) => listener())
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(getSnapshot() === 'dark' ? 'light' : 'dark')
  }, [setTheme])

  return {
    theme,
    isDark: theme === 'dark',
    setTheme,
    toggleTheme,
  }
}
