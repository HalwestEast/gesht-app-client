import { useEffect, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'

import { Frozen } from '@/components/motion/Frozen'
import { usePresence } from '@/hooks/usePresence'
import {
  DURATION,
  EASE,
  gsap,
  isShown,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion'

/**
 * Follows the height of what's inside. When that opens, closes or changes, the
 * rest of the page moves along with it instead of jumping. While it closes, its
 * content stays as it was.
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
 * Opening, and also following content that changes: when both happen together,
 * they stay in step, and the page below goes straight to its new place.
 */
const OPENING = 0.36
const CLOSING = 0.3

/**
 * While the height changes, whatever doesn't fit is cut off. This is some room
 * above and below the content, so its shadows and focus rings aren't cut too.
 */
const ROOM = 8

/**
 * The frame while its height changes. The room takes no space on the page: `top`
 * and the margin take it back.
 */
const MOVING = {
  minHeight: '',
  overflowY: 'clip',
  position: 'relative',
  top: `-${ROOM}px`,
  paddingBlock: `${ROOM}px`,
  marginBottom: `-${2 * ROOM}px`,
}

/**
 * The frame while nothing moves. It has no fixed height, so nothing inside is
 * ever cut off, but it doesn't get shorter by itself: at the bottom of a page
 * the browser would jump up, before we can make it smooth.
 *
 * The room is gone too. It would lie over the edge of a button above the frame,
 * and then you couldn't click there.
 */
function rest(frame: HTMLElement, height: number) {
  Object.assign(frame.style, {
    height: '',
    minHeight: `${height}px`,
    overflowY: '',
    position: '',
    top: '',
    paddingBlock: '',
    marginBottom: '',
  })
}

// When the window last got wider or narrower. We listen for it, because asking
// for the window's width can make the browser measure the whole page again, and
// a long list of comments would ask once for each of them.
let windowWidth = window.innerWidth
let resizedAt = -Infinity
window.addEventListener('resize', () => {
  if (window.innerWidth === windowWidth) return
  windowWidth = window.innerWidth
  resizedAt = performance.now()
})

/** Moves the frame from one height (of the content) to another. */
function glide(
  frame: HTMLElement,
  from: number,
  to: number,
  { duration, onComplete }: { duration: number; onComplete: () => void },
) {
  // Set by hand and not with fromTo(), which lets go of it for a moment when it
  // starts
  Object.assign(frame.style, { ...MOVING, height: `${from + 2 * ROOM}px` })
  return gsap.to(frame, {
    height: to + 2 * ROOM,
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
  // The latest glide. Asking GSAP whether the frame is moving doesn't work: it
  // says no until its next tick.
  const latest = useRef<gsap.core.Tween | null>(null)
  const isMoving = () =>
    latest.current !== null && latest.current.progress() < 1

  /** How much of the content's height you see right now */
  const getVisibleHeight = (frame: HTMLElement) =>
    // The content may have changed size already, so only trust the frame while
    // it's moving
    isMoving() ? frame.offsetHeight - 2 * ROOM : (height.current ?? 0)

  const { contextSafe } = useGSAP(
    () => {
      const frame = frameRef.current
      const content = contentRef.current
      if (!frame || !content) return

      const before = getVisibleHeight(frame)
      const isFirst = height.current === null
      if (!isShown(frame)) {
        height.current = null
        if (!open) onExited()
        return
      }
      const after = content.offsetHeight
      height.current = after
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
        latest.current = glide(frame, before, after, {
          duration: OPENING,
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
        latest.current = glide(frame, before, 0, {
          duration: CLOSING,
          onComplete: onExited,
        })
      }
    },
    { dependencies: [open] },
  )

  // The content changed size by itself
  useEffect(() => {
    const frame = frameRef.current
    const content = contentRef.current
    if (!open || !frame || !content) return

    const follow = contextSafe((after: number) => {
      if (after === 0 && !isShown(frame)) {
        height.current = null
        return
      }
      const before = getVisibleHeight(frame)
      const wasMoving = isMoving()
      // One pixel can be a rounding difference
      const isSame = Math.abs(after - (height.current ?? after)) <= 1
      height.current = after
      if (isSame && wasMoving) return

      const isInstant =
        isSame ||
        prefersReducedMotion() ||
        // Text that wraps differently in a resized window isn't worth animating
        performance.now() - resizedAt < 100 ||
        // You're dragging the corner of a text field to make it bigger
        content.querySelector('textarea:active') !== null

      if (isInstant && !wasMoving) {
        rest(frame, after)
        return
      }
      latest.current = glide(frame, before, after, {
        duration: OPENING,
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
    <div ref={frameRef} inert={!open} className={className}>
      {/* flow-root: margins inside count as part of the height */}
      <div ref={contentRef} className="flow-root">
        <Frozen when={!open}>{children}</Frozen>
      </div>
    </div>
  )
}
