import { useCallback, useEffect, useRef } from 'react'

import {
  DURATION,
  EASE,
  gsap,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion'
import { cn } from '@/lib/utils'

/**
 * The highlight behind the active item of a tab list, a menu or a row of
 * filters: one element that slides from the old item to the new one. When
 * nothing is active it fades out.
 *
 * Put it inside the list, next to the items. The list must be `relative` and
 * the items need a higher z-index, or the highlight covers their text.
 */
export function SlidingIndicator({
  active,
  itemSelector,
  className,
}: {
  /** Which item is active. The highlight slides when this changes. */
  active: string | null | undefined
  /** Finds the active item in the list, e.g. '[aria-current=page]' */
  itemSelector: string
  /** How the highlight looks: its colour, corners, border and shadow */
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  // Where the highlight is, or is sliding to. Null while nothing is active.
  const target = useRef<Box | null>(null)
  const isPlaced = useRef(false)

  const { context, contextSafe } = useGSAP()

  const place = useCallback(
    (slide: boolean) => {
      const highlight = ref.current
      const list = highlight?.parentElement
      if (!highlight || !list) return

      const item = list.querySelector<HTMLElement>(itemSelector)
      if (!item) {
        target.current = null
        context.kill()
        gsap.to(highlight, {
          opacity: 0,
          duration: isPlaced.current ? DURATION.fast : 0,
        })
        return
      }

      const box = getBox(item, list)
      // The list is hidden, e.g. in a closed tab. The ResizeObserver below
      // calls this again as soon as it shows.
      if (box.width === 0) return

      const from = target.current
      if (from && isSameBox(from, box)) return
      target.current = box

      // Stop the previous slide, and forget it: a menu stays on the page for as
      // long as the app is open, and GSAP keeps its animations until then
      context.kill()
      if (from && slide && !prefersReducedMotion()) {
        gsap.to(highlight, {
          ...box,
          opacity: 1,
          duration: 0.34,
          ease: EASE.out,
        })
      } else {
        gsap.set(highlight, box)
        gsap.to(highlight, {
          opacity: 1,
          // The first time it's simply there; later it fades in on the new item
          duration: isPlaced.current ? DURATION.fast : 0,
        })
      }
      isPlaced.current = true
    },
    [context, itemSelector],
  )

  useGSAP(() => place(true), { dependencies: [active, place] })

  // Items also move without another one becoming active: when the window is
  // resized, the font has loaded or a badge appears
  useEffect(() => {
    const list = ref.current?.parentElement
    if (!list) return

    const follow = contextSafe(() => {
      // In the middle of a slide, carry on sliding to the new place
      place(gsap.isTweening(ref.current))
    })
    const observer = new ResizeObserver(() => follow())
    observer.observe(list)
    const item = list.querySelector(itemSelector)
    if (item) observer.observe(item)
    return () => observer.disconnect()
  }, [active, itemSelector, place, contextSafe])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute top-0 left-0 opacity-0',
        className,
      )}
    />
  )
}

interface Box {
  x: number
  y: number
  width: number
  height: number
}

/**
 * Where an item is in its list. Offsets, not getBoundingClientRect, because
 * they ignore transforms: a dialog or a page may still be moving into place.
 */
function getBox(item: HTMLElement, list: HTMLElement): Box {
  let x = 0
  let y = 0
  let element: Element | null = item
  while (element instanceof HTMLElement && element !== list) {
    x += element.offsetLeft
    y += element.offsetTop
    element = element.offsetParent
  }
  return { x, y, width: item.offsetWidth, height: item.offsetHeight }
}

function isSameBox(a: Box, b: Box): boolean {
  return (
    a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height
  )
}
