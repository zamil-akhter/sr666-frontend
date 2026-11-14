const isDev = import.meta.env.DEV

/**
 * Typed runtime environment configuration.
 * Centralizes all access to `import.meta.env` in one place.
 */
export const env = {
  appName: (import.meta.env.VITE_APP_NAME as string | undefined) ?? 'SR666',
  // In local dev, default to the Vite proxy path so both laptop and mobile LAN clients work seamlessly.
  apiBaseUrl:
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
    (isDev ? '/api' : 'http://localhost:3000'),
  isDev,
  isProd: import.meta.env.PROD,
} as const
