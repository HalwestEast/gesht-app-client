import { useEffect, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'

import { usePresence } from '@/hooks/usePresence'
import {
  DURATION,
  EASE,
  gsap,
  isShown,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion'
import { cn } from '@/lib/utils'

/**
 * Follows the height of what's inside. When that opens, closes or changes, the
 * rest of the page moves along with it instead of jumping.
 *
 *   <SmoothHeight open={isOpen}>…</SmoothHeight>
 *   <SmoothHeight>{isEditing ? <Form /> : <Text />}</SmoothHeight>
 *
 * Put the space around it inside it (`pb-5` on the content, not a margin or a
 * `gap` on the parent), so that space opens and closes too.
 */
export function SmoothHeight({
  open = true,
  onClosed,
  className,
  children,
}: {
  open?: boolean
  /** Runs when it's closed and off the page */
  onClosed?: () => void
  className?: string
  children: ReactNode
}) {
  const { present, onExited } = usePresence(open)

  // What's there from the start just shows, and only what opens later is
  // animated. (The panel reads this first: effects of children run earlier.)
  const hasShown = useRef(false)
  useEffect(() => {
    hasShown.current = true
  }, [])

  if (!present) return null

  return (
    <Panel
      open={open}
      canAnimateIn={hasShown}
      onExited={() => {
        onExited()
        onClosed?.()
      }}
      className={className}
    >
      {children}
    </Panel>
  )
}

/**
 * Room above and below the content, so that shadows and focus rings aren't cut
 * off while the height changes. The frame has it as padding (`py-2`), and an
 * equal negative margin (`-my-2`) so that it takes no space on the page.
 */
const ROOM = 8

/** The frame when it's closed: only the room is left */
const CLOSED = 2 * ROOM

/**
 * The frame while nothing moves. It has no fixed height, so nothing inside is
 * ever cut off, but it doesn't get shorter by itself: at the bottom of a page
 * the browser would jump up, before we can make it smooth.
 */
function rest(frame: HTMLElement, height: number) {
  Object.assign(frame.style, {
    height: '',
    minHeight: `${height}px`,
    overflowY: '',
  })
}

/** Moves the frame from one height to another. */
function glide(
  frame: HTMLElement,
  from: number,
  to: number,
  { duration, onComplete }: { duration: number; onComplete: () => void },
) {
  // Set by hand and not with fromTo(), which lets go of it for a moment when it
  // starts
  Object.assign(frame.style, {
    height: `${from}px`,
    minHeight: '',
    overflowY: 'clip',
  })
  gsap.to(frame, {
    height: to,
    duration,
    ease: EASE.out,
    overwrite: true,
    onComplete,
  })
}

function Panel({
  open,
  canAnimateIn,
  onExited,
  className,
  children,
}: {
  open: boolean
  canAnimateIn: RefObject<boolean>
  onExited: () => void
  className?: string
  children: ReactNode
}) {
  const frameRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  // The height of the content that the frame fits, or is on its way to fit.
  // Null when we don't know it: at the start, and while a closed tab hides it.
  const height = useRef<number | null>(null)

  const { contextSafe } = useGSAP(
    () => {
      const frame = frameRef.current
      const content = contentRef.current
      if (!frame || !content) return

      // Start from the height it had on screen. The content may have changed
      // size in this same update, so only trust the frame while it's moving.
      const before = gsap.isTweening(frame)
        ? frame.offsetHeight
        : (height.current ?? 0) + CLOSED
      const isFirst = height.current === null
      if (!isShown(frame)) {
        height.current = null
        if (!open) onExited()
        return
      }
      height.current = content.offsetHeight
      if (isFirst && !canAnimateIn.current) return

      const lessMotion = prefersReducedMotion()

      if (open) {
        if (isFirst) gsap.set(content, { opacity: 0 })
        gsap.to(content, {
          opacity: 1,
          duration: DURATION.base,
          ease: 'none',
          overwrite: true,
          clearProps: 'opacity',
        })
        if (lessMotion) return
        const after = height.current + CLOSED
        glide(frame, before, after, {
          duration: 0.36,
          onComplete: () => rest(frame, after),
        })
      } else {
        gsap.to(content, {
          opacity: 0,
          duration: DURATION.fast,
          ease: 'none',
          overwrite: true,
          // With less motion it only fades
          onComplete: lessMotion ? onExited : undefined,
        })
        if (lessMotion) return
        glide(frame, before, CLOSED, { duration: 0.24, onComplete: onExited })
      }
    },
    { dependencies: [open] },
  )

  // The content changed size by itself
  useEffect(() => {
    const frame = frameRef.current
    const content = contentRef.current
    if (!open || !frame || !content) return

    let windowWidth = window.innerWidth
    const follow = contextSafe((now: number) => {
      if (!isShown(frame)) {
        height.current = null
        return
      }
      const before = height.current ?? now
      const isResizing = window.innerWidth !== windowWidth
      const isMoving = gsap.isTweening(frame)
      // One pixel can be a rounding difference
      const isSame = Math.abs(now - before) <= 1
      height.current = now
      windowWidth = window.innerWidth
      if (isSame && isMoving) return

      const isInstant =
        isSame ||
        prefersReducedMotion() ||
        // Text that wraps differently in a resized window isn't worth animating
        isResizing ||
        // You're dragging the corner of a text field to make it bigger
        content.matches(':active')

      const after = now + CLOSED
      if (isInstant && !isMoving) {
        rest(frame, after)
        return
      }
      // While moving, carry on from the height it has right now
      glide(frame, isMoving ? frame.offsetHeight : before + CLOSED, after, {
        duration: 0.3,
        onComplete: () => rest(frame, after),
      })
    })
    const observer = new ResizeObserver(([entry]) =>
      follow(entry.borderBoxSize[0].blockSize),
    )
    observer.observe(content)
    return () => observer.disconnect()
  }, [open, contextSafe])

  return (
    // `inert`: while it closes, it can't be clicked or reached with the keyboard
    <div ref={frameRef} inert={!open} className={cn('-my-2 py-2', className)}>
      {/* flow-root: margins inside count as part of the height */}
      <div ref={contentRef} className="flow-root">
        {children}
      </div>
    </div>
  )
}
