import { Flip } from 'gsap/Flip'

import { EASE, gsap, isShown } from '@/lib/motion'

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

/**
 * Only the elements you can see. Nobody sees the others move, and measuring
 * them all takes too long in a long list. With a `margin`, also those that are
 * up to that many pixels above or below the screen.
 */
export function onlyOnScreen(
  elements: Iterable<Element>,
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

/**
 * Fades out elements that have no place on the page any more, where they were.
 * For that moment they go into a layer behind the list. `frame` is the element
 * around the list, which must be `relative isolate`, and `before` is where it
 * was.
 */
export function fadeOutInPlace(
  gone: Array<Pick<Flip.ElementState, 'element' | 'bounds' | 'opacity'>>,
  frame: Element,
  before: DOMRect,
) {
  const layer = document.createElement('ul')
  // Cut off below the frame (with a little room for shadows). Otherwise the
  // page stays longer until they're gone, and then the browser jumps up.
  layer.className =
    'pointer-events-none absolute inset-x-0 top-0 -bottom-3 -z-10 overflow-y-clip'
  layer.setAttribute('aria-hidden', 'true')
  layer.inert = true

  for (const { element, bounds } of gone) {
    Object.assign((element as HTMLElement).style, {
      position: 'absolute',
      left: `${bounds.left - before.left}px`,
      top: `${bounds.top - before.top}px`,
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
      margin: '0',
      willChange: 'transform',
    })
    layer.append(element)
  }
  frame.append(layer)

  gsap.fromTo(
    layer.children,
    // Some may have been halfway through coming in
    { opacity: (index: number) => gone[index].opacity, x: 0, y: 0, scale: 1 },
    {
      opacity: 0,
      scale: 0.94,
      duration: 0.24,
      ease: EASE.in,
      onComplete: () => layer.remove(),
    },
  )
}
