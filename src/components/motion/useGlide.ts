import { useRef } from 'react'

import { Flip, SIMPLE } from '@/components/motion/flip'
import {
  DURATION,
  EASE,
  gsap,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion'

/**
 * When a change moves things to another place in their container, this makes
 * them glide there, and the page below glides along. Call `remember` right
 * before the change, and give the state that changes as `dependency`.
 *
 *   const remember = useGlide(isWide)
 *   …
 *   remember(list, list.children)
 *   setIsWide(true)
 */
export function useGlide(dependency: unknown) {
  const before = useRef<{
    container: HTMLElement
    height: number
    places: Flip.FlipState
  } | null>(null)

  useGSAP(
    (context) => {
      // Forget the earlier ones, they're done (see Flip.getState below)
      context.kill()
      const from = before.current
      before.current = null
      if (!from) return

      const { container, height, places } = from
      const change = container.offsetHeight - height
      const timing = { duration: DURATION.base, ease: EASE.out }

      Flip.from(places, {
        ...SIMPLE,
        ...timing,
        // Only moves them, they don't change size
        scale: true,
      })
      if (change !== 0) {
        // What's below the container starts at its old place. This is a margin,
        // so the container itself can still open and close things inside it.
        // It's set through GSAP, which then also takes it away if the component
        // goes away: the container can stay on the page longer than that.
        gsap.set(container, { marginBottom: -change })
        gsap.to(container, {
          ...timing,
          marginBottom: 0,
          overwrite: true,
          clearProps: 'marginBottom',
        })
      }
    },
    { dependencies: [dependency] },
  )

  return (container: HTMLElement, elements: ArrayLike<Element>) => {
    before.current = prefersReducedMotion()
      ? null
      : {
          container,
          height: container.offsetHeight,
          places: Flip.getState(elements, SIMPLE),
        }
  }
}
