import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui'
import type { AppRoutePath } from '@/constants'
import { cn } from '@/utils'
import { HOME_BANNERS } from '../constants/home.data'

export interface HomeBannerCarouselProps {
  onNavigate: (path: AppRoutePath) => void
}

const SWIPE_THRESHOLD_PX = 40

/**
 * Nine-slide promotional image carousel with smooth track sliding, swipe gestures,
 * arrow controls, dot indicators, and automatic playback paused on interaction.
 */
export function HomeBannerCarousel({ onNavigate }: HomeBannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})
  const dragStartX = useRef<number | null>(null)
  const totalSlides = HOME_BANNERS.length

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
    }, 4000)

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
      className="home-carousel"
      aria-label="Featured promotions"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div
        className="home-carousel-viewport"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartX.current = null
          setIsPaused(false)
        }}
      >
        <div
          className="home-carousel-track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {HOME_BANNERS.map((slide, index) => {
            const showImage = Boolean(slide.imageUrl) && !failedImages[slide.id]
            return (
              <div
                key={slide.id}
                className="home-banner"
                style={{ background: slide.gradient }}
                aria-hidden={index !== activeIndex}
              >
                {showImage ? (
                  <img
                    src={slide.imageUrl}
                    alt={slide.title}
                    className="home-banner-img"
                    draggable={false}
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                    }
                  />
                ) : (
                  <div className="home-banner-content">
                    <span className="home-banner-eyebrow">{slide.eyebrow}</span>
                    <h2 className="home-banner-title">{slide.title}</h2>
                    <span className="home-banner-highlight">
                      {slide.highlight}
                    </span>
                    <button
                      type="button"
                      className="home-banner-cta"
                      onClick={(event) => {
                        event.stopPropagation()
                        onNavigate(slide.targetRoute)
                      }}
                    >
                      {slide.ctaLabel}
                    </button>
                  </div>
                )}

                {slide.badgeCount ? (
                  <span className="home-banner-badge">{slide.badgeCount}</span>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>

      <span className="home-carousel-counter" aria-live="polite">
        {activeIndex + 1} / {totalSlides}
      </span>

      <button
        type="button"
        className="home-carousel-arrow home-carousel-arrow--prev"
        aria-label="Previous slide"
        onClick={() => goTo(activeIndex - 1)}
      >
        <ChevronLeftIcon width={18} height={18} />
      </button>

      <button
        type="button"
        className="home-carousel-arrow home-carousel-arrow--next"
        aria-label="Next slide"
        onClick={() => goTo(activeIndex + 1)}
      >
        <ChevronRightIcon width={18} height={18} />
      </button>

      <div
        className="home-carousel-dots"
        role="tablist"
        aria-label="Banner slides"
      >
        {HOME_BANNERS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show slide ${index + 1}: ${item.title}`}
            className={cn(
              'home-carousel-dot',
              index === activeIndex && 'home-carousel-dot--active',
            )}
            onClick={() => goTo(index)}
          />
        ))}
      </div>
    </section>
  )
}
