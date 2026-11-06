const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], [role="tab"], [role="radio"], [role="checkbox"], [role="option"]'
const MOVE_THRESHOLD_PX = 8
const HOLD_DELAY_MS = 75
const RELEASE_DURATION_MS = 95
const TAP_ATTR = 'data-tap-active'

interface ActiveTouch {
  pointerId: number
  target: HTMLElement
  startX: number
  startY: number
  activated: boolean
  holdTimer: number | null
}

function findInteractiveTarget(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null
  const el = node.closest<HTMLElement>(INTERACTIVE_SELECTOR)
  if (!el) return null
  if (el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true') {
    return null
  }
  return el
}

/**
 * Installs a lightweight global tap feedback controller that gives real taps
 * subtle visual feedback without triggering highlights during touch scrolling.
 */
export function installTapFeedback(): () => void {
  let active: ActiveTouch | null = null
  const pendingTimers = new Map<HTMLElement, number>()

  function clearFeedback(el: HTMLElement) {
    const existing = pendingTimers.get(el)
    if (existing !== undefined) {
      window.clearTimeout(existing)
      pendingTimers.delete(el)
    }
    el.removeAttribute(TAP_ATTR)
  }

  function activateFeedback(el: HTMLElement) {
    const existing = pendingTimers.get(el)
    if (existing !== undefined) {
      window.clearTimeout(existing)
      pendingTimers.delete(el)
    }
    el.setAttribute(TAP_ATTR, 'true')
  }

  function scheduleClear(el: HTMLElement) {
    const existing = pendingTimers.get(el)
    if (existing !== undefined) {
      window.clearTimeout(existing)
    }
    const timer = window.setTimeout(() => {
      el.removeAttribute(TAP_ATTR)
      pendingTimers.delete(el)
    }, RELEASE_DURATION_MS)
    pendingTimers.set(el, timer)
  }

  function cancelActive() {
    if (!active) return
    if (active.holdTimer !== null) {
      window.clearTimeout(active.holdTimer)
    }
    if (active.activated) {
      clearFeedback(active.target)
    }
    active = null
  }

  function handlePointerDown(event: PointerEvent) {
    if (!event.isPrimary) return
    if (event.pointerType === 'mouse' && event.button !== 0) return

    const target = findInteractiveTarget(event.target)
    if (!target) return

    cancelActive()

    const state: ActiveTouch = {
      pointerId: event.pointerId,
      target,
      startX: event.clientX,
      startY: event.clientY,
      activated: false,
      holdTimer: null,
    }

    // Mouse clicks can show feedback immediately; touch waits briefly to distinguish taps from scrolls.
    if (event.pointerType === 'mouse') {
      state.activated = true
      activateFeedback(target)
    } else {
      state.holdTimer = window.setTimeout(() => {
        if (active === state) {
          state.activated = true
          state.holdTimer = null
          activateFeedback(target)
        }
      }, HOLD_DELAY_MS)
    }

    active = state
  }

  function handlePointerMove(event: PointerEvent) {
    if (!active || event.pointerId !== active.pointerId) return
    const dx = Math.abs(event.clientX - active.startX)
    const dy = Math.abs(event.clientY - active.startY)
    if (dx > MOVE_THRESHOLD_PX || dy > MOVE_THRESHOLD_PX) {
      cancelActive()
    }
  }

  function handlePointerUp(event: PointerEvent) {
    if (!active || event.pointerId !== active.pointerId) return
    const { target, holdTimer, activated } = active
    active = null

    if (holdTimer !== null) {
      window.clearTimeout(holdTimer)
    }

    // Even a very quick tap gets a brief tactile flash before clearing cleanly.
    if (!activated) {
      activateFeedback(target)
    }
    scheduleClear(target)
  }

  function handlePointerCancel(event: PointerEvent) {
    if (!active || event.pointerId !== active.pointerId) return
    cancelActive()
  }

  function handleScroll() {
    cancelActive()
  }

  document.addEventListener('pointerdown', handlePointerDown, { passive: true })
  document.addEventListener('pointermove', handlePointerMove, { passive: true })
  document.addEventListener('pointerup', handlePointerUp, { passive: true })
  document.addEventListener('pointercancel', handlePointerCancel, {
    passive: true,
  })
  window.addEventListener('scroll', handleScroll, {
    passive: true,
    capture: true,
  })

  return () => {
    cancelActive()
    pendingTimers.forEach((timer, el) => {
      window.clearTimeout(timer)
      el.removeAttribute(TAP_ATTR)
    })
    pendingTimers.clear()
    document.removeEventListener('pointerdown', handlePointerDown)
    document.removeEventListener('pointermove', handlePointerMove)
    document.removeEventListener('pointerup', handlePointerUp)
    document.removeEventListener('pointercancel', handlePointerCancel)
    window.removeEventListener('scroll', handleScroll, { capture: true })
  }
}
