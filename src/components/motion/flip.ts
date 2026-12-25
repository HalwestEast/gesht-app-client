import { Flip } from 'gsap/Flip'

import { TRAVEL } from '@/components/motion/glideUp'
import { EASE, gsap } from '@/lib/motion'

/*
 * GSAP's Flip moves things from their old place on the page to their new one:
 * it remembers where they were, lets the page change, and animates the
 * difference. This is what the parts of the app that use it have in common.
 */

gsap.registerPlugin(Flip)

export { Flip }

/**
 * Tells Flip that nothing is rotated or scaled, so it can measure in a much
 * faster way. Without it, a slow phone needs a moment before anything moves.
 */
export const SIMPLE = { simple: true }

/** An element that has no place on the page any more, and how it was */
type Gone = Pick<Flip.ElementState, 'element' | 'bounds' | 'opacity'>

/** Fades out elements that are gone, where they were (see putBack). */
export function fadeOutInPlace(
  gone: Array<Gone>,
  frame: Element,
  before: DOMRect,
  duration = 0.24,
  room?: number,
) {
  const layer = putBack(gone, frame, before, room)
  gsap.to(layer.children, {
    opacity: 0,
    scale: 0.94,
    duration,
    ease: EASE.in,
    onComplete: () => layer.remove(),
  })
}

/** Moves elements that are gone `y` pixels, off the screen (see putBack). */
export function slideOut(
  gone: Array<Gone>,
  frame: Element,
  before: DOMRect,
  y: number,
  room?: number,
) {
  const layer = putBack(gone, frame, before, room)
  // Above the list, unlike the ones that fade
  layer.style.zIndex = '1'
  gsap.to(layer.children, { y, ...TRAVEL, onComplete: () => layer.remove() })
}

/**
 * How far a group has to move until it's just off the screen: down, or up (then
 * it's less than zero).
 */
export function getWayOut(group: Array<DOMRect>, isDown: boolean): number {
  return isDown
    ? window.innerHeight - Math.min(...group.map(({ top }) => top))
    : -Math.max(...group.map(({ bottom }) => bottom))
}

/**
 * Puts elements that are gone back where they were, for a last animation. They
 * go into a layer behind the list. `frame` is the element around the list, which
 * must be `relative isolate`, and `before` is where it was.
 *
 * They're cut off `room` pixels below the frame. Otherwise the page would stay
 * longer until they're gone, and then the browser jumps up. The standard room
 * is just enough for a shadow.
 */
function putBack(
  gone: Array<Gone>,
  frame: Element,
  before: DOMRect,
  room = 12,
) {
  const layer = document.createElement('ul')
  layer.className =
    'pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-y-clip'
  layer.style.bottom = `${-room}px`
  layer.setAttribute('aria-hidden', 'true')
  layer.inert = true

  for (const { element, bounds, opacity } of gone) {
    Object.assign((element as HTMLElement).style, {
      position: 'absolute',
      left: `${bounds.left - before.left}px`,
      top: `${bounds.top - before.top}px`,
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
      margin: '0',
      willChange: 'transform',
    })
    // It may have been halfway through another animation. `bounds` knows where,
    // so forget the rest of it.
    gsap.set(element, { opacity, x: 0, y: 0, scale: 1 })
    layer.append(element)
  }
  frame.append(layer)
  return layer
}
