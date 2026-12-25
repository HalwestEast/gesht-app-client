import { useRouterState } from '@tanstack/react-router'
import { createContext, use, useRef } from 'react'
import type { RefObject } from 'react'

import {
  EASE,
  gsap,
  onlyOnScreen,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion'

/** The address of the page whose entrance has played (see useArrival) */
export const ShownPageContext = createContext<RefObject<string | null>>({
  current: null,
})

/** Whether the tab panel around you was open already (see components/ui/tabs) */
export const ShownPanelContext = createContext<RefObject<boolean>>({
  current: true,
})

/** The page on screen, or null while the next page is still loading */
function usePage(): string | null {
  return useRouterState({
    select: ({ matches }) => {
      const page = matches.at(-1)
      return page && page.status !== 'pending' ? page.pathname : null
    },
  })
}

/**
 * Fades each page in, rising a little, when you go from one page to another.
 * Put `pageRef` on the element around the pages, and `shownPage` in
 * <ShownPageContext> around that.
 */
export function usePageTransition() {
  const pageRef = useRef<HTMLDivElement>(null)
  const shownPage = useRef<string | null>(null)
  const page = usePage()

  useGSAP(
    (context) => {
      if (page === null || page === shownPage.current) return
      shownPage.current = page

      // Forget the previous one: GSAP keeps it until the app closes otherwise
      context.kill()
      gsap.fromTo(
        pageRef.current,
        { opacity: 0, y: prefersReducedMotion() ? 0 : 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          ease: EASE.out,
          // A leftover transform would trap things with a fixed position
          clearProps: 'opacity,transform',
        },
      )
    },
    { dependencies: [page] },
  )

  return { pageRef, shownPage }
}

/**
 * For content that takes the place of a loading skeleton: its elements come in
 * one after another. When the whole page or tab is just opening (we already had
 * the data), this does nothing, because that has a transition of its own.
 *
 * `getTargets` picks the elements, in order. Without it, the element with the
 * ref comes in as one piece.
 */
export function useArrival<T extends HTMLElement>(
  getTargets?: (container: T) => ArrayLike<Element>,
) {
  const ref = useRef<T>(null)
  const page = usePage()
  const shownPage = use(ShownPageContext)
  const shownPanel = use(ShownPanelContext)

  useGSAP(() => {
    const container = ref.current
    // React runs this before the effects of the page and the tab around it, so
    // when they are opening right now they aren't marked as shown yet
    if (!container || shownPage.current !== page || !shownPanel.current) return

    const targets = onlyOnScreen(getTargets?.(container) ?? [container])
    if (targets.length === 0) return
    gsap.fromTo(
      targets,
      { opacity: 0, y: prefersReducedMotion() ? 0 : 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: EASE.out,
        // A big screen shows many: don't make the last ones wait long
        stagger: (index: number) => Math.min(index, 7) * 0.05,
        clearProps: 'opacity,transform',
        data: ARRIVAL,
      },
    )
  }, [])

  return ref
}

/** Marks the animations of useArrival, so finishArrival can find them */
const ARRIVAL = 'arrival'

/** Puts elements that are still coming in at their place, before moving them. */
export function finishArrival(elements: ArrayLike<Element>) {
  for (const tween of gsap.getTweensOf(Array.from(elements))) {
    if (tween.data === ARRIVAL) tween.progress(1)
  }
}
