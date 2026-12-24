import { createContext, useRef, useState } from 'react'

import {
  DURATION,
  EASE,
  gsap,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion'

/*
 * How the modals in components/ui (dialog and alert-dialog) open and close.
 *
 * Radix takes a closed modal off the page at once, unless a CSS animation is
 * running. GSAP isn't one, so we keep the modal on the page ourselves: the root
 * shares whether it's open, the content stays (see hooks/usePresence.ts) and
 * leaves when its closing animation is done.
 */

/** Whether the modal around you is open. */
export const ModalOpenContext = createContext(false)

/**
 * The open state of a modal, with the same rules as Radix: when `open` is given
 * the parent decides, otherwise the modal remembers it by itself.
 */
export function useModalState({
  open,
  defaultOpen = false,
  onOpenChange,
}: {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen)

  return {
    open: open ?? ownOpen,
    setOpen: (next: boolean) => {
      setOwnOpen(next)
      onOpenChange?.(next)
    },
  }
}

/**
 * When a modal closes, Radix moves the keyboard focus back to its trigger. Many
 * of ours have none (we open them from code), and then the focus would be lost.
 * This gives it back to what had it before, usually the button you pressed.
 *
 * Returns a handler for the content's `onCloseAutoFocus`.
 */
export function useReturnFocus(onCloseAutoFocus?: (event: Event) => void) {
  const [opener] = useState(() => document.activeElement)

  return (event: Event) => {
    onCloseAutoFocus?.(event)
    if (event.defaultPrevented) return
    if (!(opener instanceof HTMLElement) || !opener.isConnected) return
    if (opener === document.body) return

    event.preventDefault()
    // Unless you're already typing or tapping somewhere else
    if (document.activeElement === document.body) {
      opener.focus({ preventScroll: true })
    }
  }
}

/**
 * The animation itself: the page behind dims while the panel rises into place,
 * and closing is the same thing backwards, a little faster. Closing halfway
 * through opening (or the other way round) carries on from where the panel is.
 *
 * Use it in a component inside the portal, so the panel exists when the first
 * animation starts. `onExited` runs when the modal can be taken off the page.
 */
export function useModalMotion(open: boolean, onExited: () => void) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const hasOpened = useRef(false)

  useGSAP(
    () => {
      const overlay = overlayRef.current
      const panel = panelRef.current
      const away = prefersReducedMotion()
        ? { opacity: 0 }
        : { opacity: 0, y: 16, scale: 0.97 }

      if (open) {
        if (!hasOpened.current) {
          // See-through instead of `visibility: hidden`, because Radix puts the
          // focus in the panel while it's still coming in
          gsap.set(overlay, { opacity: 0 })
          gsap.set(panel, away)
          hasOpened.current = true
        }
        gsap.to(overlay, {
          opacity: 1,
          duration: DURATION.base,
          ease: 'none',
          overwrite: true,
        })
        gsap.to(panel, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.36,
          ease: EASE.out,
          overwrite: true,
          clearProps: 'opacity,transform',
        })
      } else {
        gsap.to(panel, {
          ...away,
          duration: DURATION.fast,
          ease: EASE.in,
          overwrite: true,
        })
        gsap.to(overlay, {
          opacity: 0,
          duration: 0.2,
          ease: 'none',
          overwrite: true,
          onComplete: onExited,
        })
      }
    },
    { dependencies: [open] },
  )

  return { overlayRef, panelRef }
}
