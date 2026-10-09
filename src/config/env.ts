/**
 * Typed runtime environment configuration.
 * Centralizes all access to `import.meta.env` in one place.
 */
export const env = {
  appName: (import.meta.env.VITE_APP_NAME as string | undefined) ?? 'SR666',
  apiBaseUrl:
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
    'http://localhost:3000/api/v1',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const
