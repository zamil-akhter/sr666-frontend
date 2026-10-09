import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

/**
 * Catches unexpected rendering errors in its subtree to prevent full-app crashes.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // Replace with an error reporting service (e.g., Sentry) in production.
    console.error('Unhandled UI error:', error, info)
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="page-loader" role="alert">
            <div>
              <h2>Something went wrong</h2>
              <p className="text-muted">Please refresh the page and try again.</p>
            </div>
          </div>
        )
      )
    }

    return this.props.children
  }
}
