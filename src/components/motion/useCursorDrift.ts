import { useRef } from 'react'
import type { PointerEvent } from 'react'

import { gsap, prefersReducedMotion, useGSAP } from '@/lib/motion'

/**
 * Gives a card a little depth: while the mouse moves over it, the parts marked
 * with `data-drift` move by up to that many pixels. A positive number follows
 * the mouse (things in front), a negative one goes the other way (things
 * further back).
 *
 *   <Link {...drift}>
 *     <div data-drift="-6"><img /></div>
 *     <p data-drift="3">In front</p>
 *   </Link>
 *
 * A marked part can't have its own hover movement (`hover:translate-…`,
 * `rotate-…`), because GSAP takes over all its transforms. Put that on an
 * element inside it.
 */
export function useCursorDrift<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const parts = useRef<Array<{ amount: number; x: MoveTo; y: MoveTo }>>(null)
  const { contextSafe } = useGSAP()

  /** `x` and `y` go from -1 (left, top) to 1 (right, bottom) */
  const drift = contextSafe((x: number, y: number) => {
    // Set up on the first use: most cards never get the mouse
    parts.current ??= Array.from(
      ref.current?.querySelectorAll<HTMLElement>('[data-drift]') ?? [],
      (part) => ({
        amount: Number(part.dataset.drift),
        x: gsap.quickTo(part, 'x', { duration: 0.6, ease: 'power3.out' }),
        y: gsap.quickTo(part, 'y', { duration: 0.6, ease: 'power3.out' }),
      }),
    )
    for (const part of parts.current) {
      part.x(x * part.amount)
      part.y(y * part.amount)
    }
  })

  return {
    ref,
    onPointerMove: (event: PointerEvent<T>) => {
      // Fingers don't hover
      if (event.pointerType !== 'mouse' || prefersReducedMotion()) return
      const box = event.currentTarget.getBoundingClientRect()
      drift(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        ((event.clientY - box.top) / box.height) * 2 - 1,
      )
    },
    onPointerLeave: () => {
      if (parts.current) drift(0, 0)
    },
  }
}

type MoveTo = (value: number) => unknown
