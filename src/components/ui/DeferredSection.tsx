import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export interface DeferredSectionProps {
  children: ReactNode
  /** Reserved height to prevent layout shift (CLS) before the section mounts. */
  minHeight?: number | string
  /** Preload buffer ahead of the viewport so content is ready before scrolling arrives. */
  rootMargin?: string
  /** On mobile viewports (< 768px), wait until the user scrolls before observing/mounting. */
  waitForScrollOnMobile?: boolean
  /** Optional hook triggered once when the section approaches or enters the viewport. */
  onVisible?: () => void
  /** Render immediately without waiting for IntersectionObserver. */
  immediate?: boolean
  className?: string
}

function isMobileViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(max-width: 767px)').matches
}

/**
 * Progressively mounts below-the-fold sections using IntersectionObserver.
 * Keeps exact vertical space reserved with a lightweight skeleton placeholder,
 * then stays mounted once revealed so scrolling back up is instant.
 */
export function DeferredSection({
  children,
  minHeight = 180,
  rootMargin = '240px 0px',
  waitForScrollOnMobile = false,
  onVisible,
  immediate = false,
  className,
}: DeferredSectionProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const notifiedRef = useRef(false)
  const [revealed, setRevealed] = useState<boolean>(
    () => immediate || typeof IntersectionObserver === 'undefined',
  )
  const [scrollUnlocked, setScrollUnlocked] = useState<boolean>(
    () => !waitForScrollOnMobile || !isMobileViewport() || (typeof window !== 'undefined' && window.scrollY > 12),
  )

  // Gate mobile below-the-fold API sections until the user actually scrolls.
  useEffect(() => {
    if (immediate || revealed || scrollUnlocked) return

    function handleScroll() {
      if (window.scrollY > 12) {
        setScrollUnlocked(true)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [immediate, revealed, scrollUnlocked])

  useEffect(() => {
    if (immediate || revealed) {
      if (!notifiedRef.current) {
        notifiedRef.current = true
        onVisible?.()
      }
      return
    }

    if (!scrollUnlocked) return

    const node = sentinelRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true)
          if (!notifiedRef.current) {
            notifiedRef.current = true
            onVisible?.()
          }
          observer.disconnect()
        }
      },
      { rootMargin, threshold: 0.01 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [immediate, revealed, scrollUnlocked, rootMargin, onVisible])

  if (revealed) {
    return (
      <div className={className ? `defer-reveal ${className}` : 'defer-reveal'}>
        {children}
      </div>
    )
  }

  return (
    <div
      ref={sentinelRef}
      className={
        className ? `defer-placeholder ${className}` : 'defer-placeholder'
      }
      style={{ minHeight }}
      aria-busy="true"
      onClick={!scrollUnlocked ? () => setScrollUnlocked(true) : undefined}
    >
      <div className="defer-skeleton-card">
        <div className="defer-skeleton-line defer-skeleton-line--title" />
        <div className="defer-skeleton-line defer-skeleton-line--sub" />
        <div className="defer-skeleton-block" />
      </div>
    </div>
  )
}
