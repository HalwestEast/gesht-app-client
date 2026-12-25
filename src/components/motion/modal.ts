import { createContext, useLayoutEffect, useRef, useState } from 'react'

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
 * This gives it back to what had it before, usually the button you pressed. If
 * that's gone (you just deleted what it belonged to), the part of the page
 * around it gets the focus, like the open tab.
 *
 * Returns a handler for the content's `onCloseAutoFocus`.
 */
export function useReturnFocus(onCloseAutoFocus?: (event: Event) => void) {
  const [places] = useState(getFocusPlaces)

  return (event: Event) => {
    onCloseAutoFocus?.(event)
    if (event.defaultPrevented) return
    const place = places.find(
      (element) => element.isConnected && !element.closest('[inert]'),
    )
    if (!place) return

    event.preventDefault()
    // Unless you're already typing or tapping somewhere else
    if (document.activeElement === document.body) {
      place.focus({ preventScroll: true })
    }
  }
}

/** What has the focus, and everything around it that can have it too */
function getFocusPlaces(): Array<HTMLElement> {
  const places: Array<HTMLElement> = []
  let element = document.activeElement
  while (element instanceof HTMLElement && element !== document.body) {
    if (element.tabIndex >= 0 || element.hasAttribute('tabindex')) {
      places.push(element)
    }
    // A menu closes when you pick something in it. Around it is the button that
    // opened it.
    const opener =
      element.matches('[role=menu]') && element.getAttribute('aria-labelledby')
    element = opener ? document.getElementById(opener) : element.parentElement
  }
  return places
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
  const hasExited = useRef(false)

  // A modal can also go away together with what it belongs to: you confirm
  // "Delete trip", and you're on another page. React then takes it off the
  // screen at once, so put it back for a moment and let it fade out.
  // (This comes before the animation below, whose cleanup makes it solid again.)
  useLayoutEffect(
    () => () => {
      if (!hasExited.current)
        fadeOutLater([overlayRef.current, panelRef.current])
    },
    [],
  )

  useGSAP(
    () => {
      const overlay = overlayRef.current
      const panel = panelRef.current
      const away = prefersReducedMotion()
        ? { opacity: 0 }
        : { opacity: 0, y: 16, scale: 0.97 }
      hasExited.current = false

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
          onComplete: () => {
            hasExited.current = true
            onExited()
          },
        })
      }
    },
    { dependencies: [open] },
  )

  return { overlayRef, panelRef }
}

/** Fades out parts of a modal that React is taking off the page right now. */
function fadeOutLater(parts: Array<HTMLElement | null>) {
  const elements = parts.filter((part) => part !== null)
  // They may be halfway through closing, so carry on from how they look now
  const looks = elements.map(({ style: { opacity, transform } }) => ({
    opacity,
    transform,
  }))

  // Right after React is done, and before the browser shows anything
  queueMicrotask(() => {
    elements.forEach((element, index) => {
      Object.assign(element.style, looks[index])
      element.inert = true
    })
    document.body.append(...elements)
    gsap.to(elements, {
      opacity: 0,
      duration: DURATION.fast,
      ease: 'none',
      onComplete: () => elements.forEach((element) => element.remove()),
    })
  })
}
