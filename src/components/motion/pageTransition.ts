import { useRouterState } from '@tanstack/react-router'
import { createContext, use, useRef } from 'react'
import type { RefObject } from 'react'

import {
  DURATION,
  EASE,
  gsap,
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
 * Fades in content that takes the place of a loading skeleton (see Arrival.tsx).
 * When the whole page or tab is just opening (we already had the data), this
 * does nothing, because that has a transition of its own.
 */
export function useArrival<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const page = usePage()
  const shownPage = use(ShownPageContext)
  const shownPanel = use(ShownPanelContext)

  useGSAP(() => {
    // React runs this before the effects of the page and the tab around it, so
    // when they are opening right now they aren't marked as shown yet
    if (shownPage.current !== page || !shownPanel.current) return

    gsap.fromTo(
      ref.current,
      { opacity: 0, willChange: 'opacity' },
      {
        opacity: 1,
        duration: DURATION.base,
        ease: EASE.out,
        clearProps: 'opacity,willChange',
      },
    )
  }, [])

  return ref
}
