import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'

// useGSAP removes a component's animations when the component goes away
gsap.registerPlugin(useGSAP)

// When the browser was busy for a moment (say, putting a big page together),
// carry on from where things were instead of skipping ahead. GSAP normally does
// that only after half a second.
gsap.ticker.lagSmoothing(64, 33)

/**
 * How things move in the app. Use these instead of picking an ease or a time
 * per component, so everything feels like one product. The CSS half (for plain
 * hover and press effects) is in src/styles.css, with the same names.
 */
export const EASE = {
  /** Arriving, or answering a click: starts fast, lands softly */
  out: 'power3.out',
  /** Leaving: gets out of the way */
  in: 'power2.in',
  /** Travelling from one place on screen to another: easy to follow */
  move: 'power2.inOut',
  /** Small playful things: goes a little too far, then settles */
  pop: 'back.out(1.6)',
} as const

/** In seconds, like all GSAP times. */
export const DURATION = {
  /** Leaving, and answers to a click */
  fast: 0.16,
  /** Most things */
  base: 0.28,
  /** Things that cross a large part of the screen */
  slow: 0.5,
} as const

const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

/**
 * True when someone asked their device for less motion. Ask right before
 * animating (the setting can change), then fade or jump instead of moving.
 */
export function prefersReducedMotion(): boolean {
  return lessMotion.matches
}

/**
 * False for something hidden (`display: none`), like everything in a closed
 * tab. It has no size or place, so there's nothing to animate.
 */
export function isShown(element: Element): boolean {
  return element.getClientRects().length > 0
}

/**
 * Only the elements you can see. Nobody sees the others move, and getting them
 * all ready takes too long in a long list. With a `margin`, also those that are
 * up to that many pixels above or below the screen.
 */
export function onlyOnScreen(
  elements: ArrayLike<Element>,
  margin?: number,
): Array<Element> {
  return Array.from(elements).filter(
    (element) =>
      isShown(element) && isOnScreen(element.getBoundingClientRect(), margin),
  )
}

/** Whether you can see this place (see onlyOnScreen for the `margin`) */
export function isOnScreen({ top, bottom }: DOMRect, margin = 0): boolean {
  return bottom > -margin && top < window.innerHeight + margin
}

export { gsap, useGSAP }
