import { useLayoutEffect, useRef } from 'react'
import type { ComponentProps } from 'react'

import { useArrival } from '@/components/motion/pageTransition'
import { gsap, isShown } from '@/lib/motion'

/*
 * When something has loaded, its loading skeleton dissolves while the content
 * fades in under it. They have the same shape, so you see one turn into the
 * other, without a blink in between.
 *
 *   {isLoading ? <RowSkeletons /> : <Arrival>…</Arrival>}
 *
 * where the outer element of RowSkeletons is a <Placeholder>.
 */

/** The element around the content. */
export function Arrival(props: ComponentProps<'div'>) {
  return <div ref={useArrival<HTMLDivElement>()} {...props} />
}

/** The element around a loading skeleton. */
export function Placeholder(props: ComponentProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const element = ref.current
    const { pathname } = window.location
    return () => {
      // Not when you leave for another page before it has loaded
      if (element && window.location.pathname === pathname) dissolve(element)
    }
  }, [])

  return <div ref={ref} {...props} />
}

/**
 * Fades out an element that React is taking off the page right now, on top of
 * what comes in its place.
 */
function dissolve(element: HTMLElement) {
  const parent = element.parentElement
  if (!parent || !isShown(element)) return

  const place = element.getBoundingClientRect()
  // Its bars are pulsing. That would start again from the beginning, so keep
  // them the way they look now.
  const looks = element.getAnimations({ subtree: true }).flatMap((pulse) => {
    const bar = pulse.effect instanceof KeyframeEffect && pulse.effect.target
    return bar instanceof HTMLElement
      ? [{ bar, opacity: getComputedStyle(bar).opacity }]
      : []
  })

  // Right after React is done, and before the browser shows anything
  queueMicrotask(() => {
    if (element.isConnected || !isShown(parent)) return

    for (const { bar, opacity } of looks) {
      Object.assign(bar.style, { animation: 'none', opacity })
    }
    Object.assign(element.style, {
      position: 'absolute',
      zIndex: '1',
      width: `${place.width}px`,
      height: `${place.height}px`,
      margin: '0',
      // Lets the browser draw it once, and then only fade that picture
      willChange: 'opacity',
    })
    element.inert = true
    // As the first child: many lists put space below every child but the last
    parent.prepend(element)

    const { left, top } = element.getBoundingClientRect()
    gsap.set(element, { x: place.left - left, y: place.top - top })
    gsap.to(element, {
      opacity: 0,
      duration: 0.3,
      // The content under it needs a moment to become solid
      delay: 0.05,
      ease: 'none',
      onComplete: () => element.remove(),
    })
  })
}
