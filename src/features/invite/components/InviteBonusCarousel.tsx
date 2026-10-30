import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui'
import { cn } from '@/utils'
import { INVITE_BONUS_CARDS } from '../constants/invite.data'

const SWIPE_THRESHOLD_PX = 40

/**
 * Auto-sliding invitation bonus carousel with swipe gestures, arrow controls, and dots.
 */
export function InviteBonusCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const dragStartX = useRef<number | null>(null)
  const totalSlides = INVITE_BONUS_CARDS.length

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex((index + totalSlides) % totalSlides)
    },
    [totalSlides],
  )

  useEffect(() => {
    if (isPaused) return

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides)
    }, 3800)

    return () => {
      window.clearInterval(timer)
    }
  }, [isPaused, totalSlides])

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    dragStartX.current = event.clientX
    setIsPaused(true)
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragStartX.current === null) {
      setIsPaused(false)
      return
    }

    const deltaX = event.clientX - dragStartX.current
    if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX) {
      goTo(deltaX < 0 ? activeIndex + 1 : activeIndex - 1)
    }

    dragStartX.current = null
    setIsPaused(false)
  }

  return (
    <section
      className="invite-carousel"
      aria-label="Invitation bonus slides"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div
        className="invite-carousel-viewport"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartX.current = null
          setIsPaused(false)
        }}
      >
        <div
          className="invite-carousel-track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {INVITE_BONUS_CARDS.map((card, index) => (
            <article
              key={card.id}
              className="invite-bonus-card"
              style={{ background: card.gradient }}
              aria-hidden={index !== activeIndex}
            >
              <h2 className="invite-bonus-title">{card.label}</h2>
              <p className="invite-bonus-desc">{card.description}</p>
              <span className="invite-bonus-reward">{card.reward}</span>
            </article>
          ))}
        </div>
      </div>

      <span className="invite-carousel-counter" aria-live="polite">
        {activeIndex + 1} / {totalSlides}
      </span>

      <button
        type="button"
        className="invite-carousel-arrow invite-carousel-arrow--prev"
        aria-label="Previous bonus card"
        onClick={() => goTo(activeIndex - 1)}
      >
        <ChevronLeftIcon width={17} height={17} />
      </button>

      <button
        type="button"
        className="invite-carousel-arrow invite-carousel-arrow--next"
        aria-label="Next bonus card"
        onClick={() => goTo(activeIndex + 1)}
      >
        <ChevronRightIcon width={17} height={17} />
      </button>

      <div
        className="invite-carousel-dots"
        role="tablist"
        aria-label="Bonus card indicators"
      >
        {INVITE_BONUS_CARDS.map((card, index) => (
          <button
            key={card.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show ${card.label}`}
            className={cn(
              'invite-carousel-dot',
              index === activeIndex && 'invite-carousel-dot--active',
            )}
            onClick={() => goTo(index)}
          />
        ))}
      </div>
    </section>
  )
}
