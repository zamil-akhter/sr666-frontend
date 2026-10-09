export interface PageLoaderProps {
  message?: string
}

/**
 * Centered fallback indicator displayed while lazy routes or data are loading.
 */
export function PageLoader({ message = 'Loading...' }: PageLoaderProps) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <p>{message}</p>
    </div>
  )
}
