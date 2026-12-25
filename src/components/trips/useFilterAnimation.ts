import { useRef } from 'react'
import type { RefObject } from 'react'

import { Flip, SIMPLE, fadeOutInPlace } from '@/components/motion/flip'
import { finishArrival } from '@/components/motion/pageTransition'
import {
  DURATION,
  EASE,
  gsap,
  isOnScreen,
  isShown,
  onlyOnScreen,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion'

/** Besides the place and size of a card, also remember how see-through it is */
const CARD = { ...SIMPLE, props: 'opacity' }

/**
 * Moves the trip cards when the filter changes. Cards that stay travel to their
 * new place, the others fade out where they were, and new ones fade in. A card
 * that would have to travel further than the height of the screen fades too.
 *
 * Returns a function to call right before changing the filter. `ref` is an
 * element around the <AnimatedList> with the cards, which hides the ones that
 * don't match.
 */
export function useFilterAnimation(
  ref: RefObject<HTMLElement | null>,
  filter: string,
) {
  // The list right before the filter changes. `cards` has the ones up to one
  // screen above and below; `frame` is the box around the list.
  const before = useRef<{ cards: Flip.FlipState; frame: DOMRect } | null>(null)
  const running = useRef<gsap.core.Animation | null>(null)

  const rememberCards = () => {
    const list = ref.current?.querySelector('ul')
    const frame = list?.parentElement
    if (!list || !frame) return

    finishArrival(list.children)
    const box = frame.getBoundingClientRect()
    // Stay this tall until the animation starts. If the page suddenly gets
    // shorter while you're scrolled down, the browser jumps up.
    frame.style.minHeight = `${box.height}px`

    before.current = {
      frame: box,
      cards: Flip.getState(
        onlyOnScreen(list.children, window.innerHeight),
        CARD,
      ),
    }
    // An earlier filter animation that's still running ends here
    running.current?.progress(1)
  }

  useGSAP(
    (context) => {
      const from = before.current
      const list = ref.current?.querySelector('ul')
      const frame = list?.parentElement
      before.current = null
      if (!from || !list || !frame) return

      // Forget the earlier ones, they're done (see rememberCards)
      context.kill()

      if (prefersReducedMotion()) {
        frame.style.minHeight = ''
        running.current = gsap.fromTo(
          frame,
          { opacity: 0 },
          { opacity: 1, duration: DURATION.base, clearProps: 'opacity' },
        )
        return
      }

      // First measure everything, then change things: doing both in turns makes
      // the browser work out the whole page again and again
      const height = list.offsetHeight
      const { gridTemplateRows } = getComputedStyle(list)
      // Only cards you can see, before or after. A phone needs the time.
      const staying = from.cards.elementStates
        .filter(({ element, bounds }) => {
          if (!isShown(element)) return false
          const now = element.getBoundingClientRect()
          const distance = Math.abs(now.top - bounds.top)
          const isSeen = isOnScreen(bounds) || isOnScreen(now)
          return isSeen && distance < window.innerHeight
        })
        .map(({ element }) => element)
      const entering = onlyOnScreen(list.children).filter(
        (card) => !staying.includes(card),
      )
      const leaving = from.cards.elementStates.filter(
        ({ element, bounds }) =>
          !staying.includes(element) && isOnScreen(bounds),
      )

      // From here on the animation decides how tall the frame is. (Set by hand
      // and not with fromTo(), which lets go of it for a moment when it starts.)
      frame.style.height = `${from.frame.height}px`
      frame.style.minHeight = ''
      // Two cards in a row are equally tall, so a card that gets another
      // neighbour changes height on its way. Give the rows their final heights
      // already, or it would push the rows below it around.
      list.style.gridTemplateRows = gridTemplateRows
      // Lets the browser draw each card once, and then only move that picture
      for (const card of [...staying, ...entering] as Array<HTMLElement>) {
        card.style.willChange = 'transform'
      }

      const timeline = Flip.from(from.cards, {
        ...CARD,
        targets: staying,
        duration: DURATION.slow,
        ease: EASE.move,
        // Above the cards that come in
        zIndex: 1,
        onComplete: () => {
          frame.style.height = ''
          gsap.set([list, ...from.cards.targets, ...entering], {
            clearProps: 'all',
          })
        },
      }).to(frame, { height, duration: DURATION.slow, ease: EASE.move }, 0)

      if (entering.length > 0) {
        timeline.fromTo(
          entering,
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 0.4, ease: EASE.out },
          0.1,
        )
      }
      running.current = timeline

      if (leaving.length > 0) {
        // Copies, because the cards themselves are hidden or somewhere else now
        const copies = leaving.map(({ element, bounds, opacity }) => {
          const copy = element.cloneNode(true) as HTMLElement
          copy.style.display = 'block'
          return { element: copy, bounds, opacity }
        })
        // On its own, so it still finishes when the filter changes again
        context.ignore(() => fadeOutInPlace(copies, frame, from.frame))
      }
    },
    { dependencies: [filter] },
  )

  return rememberCards
}
