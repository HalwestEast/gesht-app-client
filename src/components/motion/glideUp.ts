import { DURATION, EASE, gsap } from '@/lib/motion'

/** Travelling to another place on the page */
export const TRAVEL = { duration: DURATION.slow, ease: EASE.move }

/**
 * When something on the page gets shorter and you're scrolled down to the end,
 * the browser has to go up, and it does that at once. This lets the page glide
 * there: `element` stays tall enough for the place you're at, and lets go of
 * that bit by bit.
 *
 * Before the change, hold on to the old height of `element` with `min-height`.
 * Call this after it, and before the browser shows anything. Returns how far
 * everything on the screen is going to move down.
 */
export function glideUp(element: HTMLElement): number {
  // Take over from an earlier glide, or from a list that was still opening or
  // closing a gap (see AnimatedList)
  gsap.killTweensOf(element)
  element.style.height = ''
  const { body, documentElement: page } = document
  const pageHeight = page.scrollHeight

  // How tall it must be for the page to fill the screen: at the place you're at
  // now, and at the top
  const rest = pageHeight - element.offsetHeight
  const now = Math.ceil(window.scrollY + window.innerHeight - rest)
  const atTop = window.innerHeight - rest

  // Let go of the old height to measure the new one. Meanwhile the page itself
  // keeps its length, or the browser would jump already.
  body.style.minHeight = `${pageHeight}px`
  element.style.minHeight = ''
  const height = element.offsetHeight
  const end = Math.max(height, atTop)

  delete element.dataset.shrinking
  if (now > height) {
    element.style.minHeight = `${now}px`
    // There's a rule for this in styles.css
    element.dataset.shrinking = ''
    gsap.to(element, {
      minHeight: end,
      ...TRAVEL,
      clearProps: 'minHeight',
      onComplete: () => {
        delete element.dataset.shrinking
      },
    })
  }
  body.style.minHeight = ''

  return Math.max(0, now - end)
}
