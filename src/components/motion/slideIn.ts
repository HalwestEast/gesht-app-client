import { DURATION, EASE, gsap, prefersReducedMotion } from '@/lib/motion'

/**
 * Brings in the next tab, question or photo from the side you're going to: from
 * the right when you go forward, from the left when you go back. Call it inside
 * useGSAP, so it stops when the component goes away.
 */
export function slideIn(
  element: Element | null | undefined,
  { goesForward, distance = 16 }: { goesForward: boolean; distance?: number },
) {
  if (!element) return

  gsap.fromTo(
    element,
    {
      opacity: 0,
      x: prefersReducedMotion() ? 0 : goesForward ? distance : -distance,
    },
    {
      opacity: 1,
      x: 0,
      // In case it was still on its way in some other direction
      y: 0,
      scale: 1,
      duration: DURATION.base,
      ease: EASE.out,
      overwrite: true,
      clearProps: 'opacity,transform',
    },
  )
}
