import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export interface DeferredSectionProps {
  children: ReactNode
  /** Reserved height to prevent layout shift (CLS) before the section mounts. */
  minHeight?: number | string
  /** Preload buffer ahead of the viewport so content is ready before scrolling arrives. */
  rootMargin?: string
  /** Optional hook triggered once when the section approaches or enters the viewport. */
  onVisible?: () => void
  /** Render immediately without waiting for IntersectionObserver. */
  immediate?: boolean
  className?: string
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
  onVisible,
  immediate = false,
  className,
}: DeferredSectionProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const notifiedRef = useRef(false)
  const [revealed, setRevealed] = useState<boolean>(
    () => immediate || typeof IntersectionObserver === 'undefined',
  )

  useEffect(() => {
    if (immediate || revealed) {
      if (!notifiedRef.current) {
        notifiedRef.current = true
        onVisible?.()
      }
      return
    }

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
  }, [immediate, revealed, rootMargin, onVisible])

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
    >
      <div className="defer-skeleton-card">
        <div className="defer-skeleton-line defer-skeleton-line--title" />
        <div className="defer-skeleton-line defer-skeleton-line--sub" />
        <div className="defer-skeleton-block" />
      </div>
    </div>
  )
}
