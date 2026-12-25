import { useRef } from 'react'
import type { RefObject } from 'react'

import {
  Flip,
  SIMPLE,
  fadeOutInPlace,
  getWayOut,
  slideOut,
} from '@/components/motion/flip'
import { TRAVEL, glideUp } from '@/components/motion/glideUp'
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

/** The list right before the filter changes */
interface Before {
  /** The box around the list */
  frame: DOMRect
  /** Where every card was, also the ones far off the screen */
  places: Map<Element, DOMRect>
  /** More about the cards up to one screen above and below */
  cards: Flip.FlipState
}

/**
 * Moves the trip cards when the filter changes. Cards that stay travel to their
 * new place, the others fade out where they were, and then new ones fade in.
 *
 * Returns a function to call right before changing the filter. `ref` is an
 * element around the <AnimatedList> with the cards, which hides the ones that
 * don't match.
 */
export function useFilterAnimation(
  ref: RefObject<HTMLElement | null>,
  filter: string,
) {
  const before = useRef<Before | null>(null)
  const running = useRef<gsap.core.Animation | null>(null)

  const rememberCards = () => {
    const list = ref.current?.querySelector('ul')
    const frame = list?.parentElement
    if (!list || !frame) return

    const box = frame.getBoundingClientRect()
    // Stay this tall until the animation starts. If the page suddenly gets
    // shorter while you're scrolled down, the browser jumps up.
    frame.style.minHeight = `${box.height}px`

    const cards = Array.from(list.children).filter(isShown)
    before.current = {
      frame: box,
      places: new Map(
        cards.map((card) => [card, card.getBoundingClientRect()]),
      ),
      cards: Flip.getState(onlyOnScreen(cards, window.innerHeight), CARD),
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

      // While the cards travel, the page glides up if it has become too short
      const glide = glideUp(frame)

      // First measure everything, then change things: doing both in turns makes
      // the browser work out the whole page again and again
      const { gridTemplateRows } = getComputedStyle(list)
      // The list is the last thing on the page. Cards that leave may show down
      // to the very end of it.
      const room = Math.floor(
        document.documentElement.scrollHeight -
          window.scrollY -
          frame.getBoundingClientRect().bottom,
      )
      // Only cards you can see, before or after. A phone needs the time.
      const entering: Array<HTMLElement> = []
      const staying: Array<{ card: HTMLElement; was: DOMRect; now: DOMRect }> =
        []
      for (const card of list.children as Iterable<HTMLElement>) {
        if (!isShown(card)) continue
        const was = from.places.get(card)
        const { x, y, width, height } = card.getBoundingClientRect()
        // Where you see it in the end
        const now = new DOMRect(x, y + glide, width, height)
        if (!was) {
          if (isOnScreen(now)) entering.push(card)
        } else if (isOnScreen(was) || isOnScreen(now)) {
          staying.push({ card, was, now })
        }
      }
      // From the end of a long list to the top is too far to follow. Those cards
      // take a short cut: they come in over the edge of the screen, or leave
      // over it.
      const isFar = staying.some(
        ({ was, now }) => Math.abs(now.top - was.top) > window.innerHeight,
      )
      const isDown = staying.some(({ was, now }) => now.top > was.top)
      const moving = staying.filter(({ now }) => !isFar || isOnScreen(now))
      const movingCards = moving.map(({ card }) => card)

      const seen = from.cards.elementStates.filter(({ bounds }) =>
        isOnScreen(bounds),
      )
      const leaving = seen.filter(({ element }) => !isShown(element))
      const going = seen.filter(({ element }) => isFar && isShown(element))

      // Two cards in a row are equally tall, so a card that gets another
      // neighbour changes height on its way. Give the rows their final heights
      // already, or it would push the rows below it around.
      list.style.gridTemplateRows = gridTemplateRows
      for (const { style } of [...movingCards, ...entering]) {
        // Lets the browser draw each card once, and then only move that picture
        style.willChange = 'transform'
      }
      // Above the cards that come in
      for (const { style } of movingCards) style.zIndex = '1'

      const timeline = Flip.from(from.cards, {
        ...CARD,
        ...TRAVEL,
        targets: isFar ? [] : movingCards,
        onComplete: () => {
          gsap.set([list, ...from.cards.targets, ...movingCards, ...entering], {
            clearProps: 'all',
          })
        },
      })

      if (isFar && moving.length > 0) {
        const wayIn = getWayOut(
          moving.map(({ now }) => now),
          !isDown,
        )
        timeline.fromTo(
          movingCards,
          { y: wayIn + glide },
          { y: 0, ...TRAVEL },
          0,
        )
      }
      if (entering.length > 0) {
        timeline.fromTo(
          entering,
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 0.4, ease: EASE.out },
          // When the ones before them are gone, or both would shine through
          0.14,
        )
      }
      running.current = timeline

      // On their own, so they still finish when the filter changes again
      context.ignore(() => {
        if (leaving.length > 0) {
          fadeOutInPlace(
            leaving.map(copyCard),
            frame,
            from.frame,
            // Quickly, when others are waiting for the place
            entering.length > 0 ? DURATION.fast : DURATION.base,
            room,
          )
        }
        if (going.length > 0) {
          const wayOut = getWayOut(
            going.map(({ bounds }) => bounds),
            isDown,
          )
          slideOut(going.map(copyCard), frame, from.frame, wayOut - glide, room)
        }
      })
    },
    { dependencies: [filter] },
  )

  return rememberCards
}

/** A card can't leave itself: by then it's hidden, or somewhere else. */
function copyCard({ element, bounds, opacity }: Flip.ElementState) {
  const copy = element.cloneNode(true) as HTMLElement
  copy.style.display = 'block'
  return { element: copy, bounds, opacity }
}
