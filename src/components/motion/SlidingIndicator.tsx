import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'

import {
  DURATION,
  EASE,
  gsap,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion'
import { cn } from '@/lib/utils'

/** How long a slide takes */
const SLIDE = 0.34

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
  // The latest slide, if it wasn't stopped
  const slide = useRef<gsap.core.Tween | null>(null)
  const isPlaced = useRef(false)

  // One context for everything below. Each useGSAP has its own, and `kill` only
  // stops the animations of that one.
  const { context, contextSafe } = useGSAP()

  /** Slides to the active item in this many seconds. 0: it's there at once. */
  const place = useCallback(
    (duration: number) => {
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
      slide.current = null
      if (!from) {
        gsap.set(highlight, box)
        gsap.to(highlight, {
          opacity: 1,
          // The first time it's simply there; later it fades in
          duration: isPlaced.current ? DURATION.fast : 0,
        })
      } else if (duration > 0 && !prefersReducedMotion()) {
        slide.current = gsap.to(highlight, {
          ...box,
          opacity: 1,
          duration,
          ease: EASE.out,
        })
      } else {
        gsap.set(highlight, { ...box, opacity: 1 })
      }
      isPlaced.current = true
    },
    [context, itemSelector],
  )

  useLayoutEffect(() => {
    contextSafe(() => place(SLIDE))()
  }, [active, place, contextSafe])

  // Items also move without another one becoming active: when the window is
  // resized, the font has loaded or a badge appears
  useEffect(() => {
    const list = ref.current?.parentElement
    if (!list) return

    const follow = contextSafe(() => {
      // In the middle of a slide, use the rest of it to go to the new place
      const { current } = slide
      place(current ? current.duration() - current.time() : 0)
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
