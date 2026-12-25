import * as DialogPrimitive from '@radix-ui/react-dialog'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ComponentProps, KeyboardEvent } from 'react'

import { slideIn } from '@/components/motion/slideIn'
import { Pattern } from '@/components/pop/Pattern'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import { usePresence } from '@/hooks/usePresence'
import { EASE, gsap, prefersReducedMotion, useGSAP } from '@/lib/motion'
import { cn } from '@/lib/utils'

export interface TripPhoto {
  id: number
  url: string
  uploader: {
    id: string | undefined
    name: string
    image?: string | null
  }
}

interface PhotoViewerProps {
  photos: Array<TripPhoto>
  /** Which photo is open, or null when the viewer is closed */
  index: number | null
  /** Asks for another photo, or null to close */
  onChange: (index: number | null) => void
  /** Finds the small version of a photo on the page */
  getThumbnail: (photo: TripPhoto) => HTMLElement | null | undefined
}

/**
 * One photo at a time on a dark backdrop, in a polaroid frame. It grows out of
 * the small photo you tapped, and goes back into it when you close it.
 */
export function PhotoViewer(props: PhotoViewerProps) {
  const { photos, index, onChange } = props
  const isOpen = index !== null
  const { present, onExited } = usePresence(isOpen)
  // The photo stays while the viewer closes
  const [lastIndex, setLastIndex] = useState(0)
  if (index !== null && index !== lastIndex) setLastIndex(index)
  // There may be fewer photos than before, if someone just deleted one
  const shownIndex = Math.min(index ?? lastIndex, photos.length - 1)

  if (!present || photos.length === 0) return null

  return (
    <DialogPrimitive.Root
      open={isOpen}
      onOpenChange={(open) => !open && onChange(null)}
    >
      <DialogPrimitive.Portal forceMount>
        <Viewer
          {...props}
          index={shownIndex}
          isOpen={isOpen}
          onExited={onExited}
        />
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

function Viewer({
  photos,
  index,
  isOpen,
  onChange,
  onExited,
  getThumbnail,
}: Omit<PhotoViewerProps, 'index'> & {
  index: number
  isOpen: boolean
  onExited: () => void
}) {
  const photo = photos[index]
  const hasMore = photos.length > 1

  const { viewerRef, frameRef } = useViewerMotion({
    isOpen,
    index,
    onExited,
    getThumbnail: () => getThumbnail(photo),
  })

  // After the last photo comes the first one again
  const step = (by: 1 | -1) =>
    onChange((index + by + photos.length) % photos.length)

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!hasMore) return
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  return (
    <DialogPrimitive.Overlay
      ref={viewerRef}
      forceMount
      inert={!isOpen}
      className="fixed inset-0 z-50"
    >
      <div data-fade className="absolute inset-0 bg-ink/95">
        <Pattern name="dots" scale={1.5} className="text-white/[0.06]" />
      </div>

      <DialogPrimitive.Content
        forceMount
        aria-describedby={undefined}
        className="absolute inset-0 flex items-center justify-center p-4 outline-none"
        onKeyDown={handleKeyDown}
        // The dark area around the photo closes the viewer
        onClick={(event) => {
          if (event.target === event.currentTarget) onChange(null)
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          getThumbnail(photo)?.focus({ preventScroll: true })
        }}
      >
        <DialogPrimitive.Title className="sr-only">
          Photo viewer
        </DialogPrimitive.Title>

        <DialogPrimitive.Close asChild>
          <ViewerButton aria-label="Close" className="end-4 top-4">
            <X className="size-5 motion-safe:group-hover/viewer:rotate-90" />
          </ViewerButton>
        </DialogPrimitive.Close>

        {hasMore && (
          <ViewerButton
            aria-label="Previous photo"
            onClick={() => step(-1)}
            className="top-1/2 left-3 -mt-5.5 sm:left-6"
          >
            <ChevronLeft className="size-6 motion-safe:group-hover/viewer:-translate-x-0.5" />
          </ViewerButton>
        )}

        {/* The photo in its frame, with who added it underneath */}
        <figure
          ref={frameRef}
          className="relative max-w-full rounded-2xl border-2 border-ink bg-white p-2 sm:p-3"
        >
          <img
            // A new element for each photo, so the previous one never shows
            // while this one is still loading
            key={photo.id}
            src={photo.url}
            alt={`Trip photo ${index + 1}`}
            className="max-h-[70vh] max-w-full rounded-lg border-2 border-ink object-contain"
          />
          <figcaption
            aria-live="polite"
            className="flex items-center gap-2 px-1 pt-2.5 pb-0.5 text-sm font-bold text-ink"
          >
            <PersonAvatar
              name={photo.uploader.name}
              image={photo.uploader.image}
              seed={photo.uploader.id ?? photo.uploader.name}
              size="sm"
            />
            <span className="min-w-0 truncate">
              <span dir="auto">{photo.uploader.name}</span> · {index + 1} /{' '}
              {photos.length}
            </span>
          </figcaption>
        </figure>

        {hasMore && (
          <ViewerButton
            aria-label="Next photo"
            onClick={() => step(1)}
            className="top-1/2 right-3 -mt-5.5 sm:right-6"
          >
            <ChevronRight className="size-6 motion-safe:group-hover/viewer:translate-x-0.5" />
          </ViewerButton>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Overlay>
  )
}

/** Round white button with an ink outline */
function ViewerButton({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      data-fade
      className={cn(
        // No transition for opacity: that belongs to the animation (data-fade)
        'group/viewer absolute z-10 grid size-11 place-items-center rounded-full border-2 border-ink bg-white text-ink shadow-pop-sm transition-[background-color,box-shadow,scale] outline-none hover:bg-yellow-200 focus-visible:ring-4 focus-visible:ring-sky-300/70 active:duration-75 motion-safe:active:scale-95 [&_svg]:transition-transform',
        className,
      )}
      {...props}
    />
  )
}

/**
 * Opening and closing: the backdrop and the buttons (`data-fade`) fade, and the
 * photo travels between the viewer and its place on the page. Going to another
 * photo: it comes in from the side you're going to, like the tabs.
 */
function useViewerMotion({
  isOpen,
  index,
  onExited,
  getThumbnail,
}: {
  isOpen: boolean
  index: number
  onExited: () => void
  getThumbnail: () => HTMLElement | null | undefined
}) {
  const viewerRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLElement>(null)
  const shownIndex = useRef<number | null>(null)

  useGSAP(
    () => {
      const frame = frameRef.current
      const surroundings = viewerRef.current?.querySelectorAll('[data-fade]')
      if (!frame || !surroundings) return

      const lessMotion = prefersReducedMotion()
      const inViewer = { x: 0, y: 0, scale: 1 }
      const onPage = {
        ...inViewer,
        ...(lessMotion ? {} : getPlaceOnPage(frame, getThumbnail())),
      }

      // It may still be opening, or going to another photo
      gsap.killTweensOf([frame, ...surroundings])

      // The photo is solid for most of the way, so you can see where it goes
      if (isOpen) {
        shownIndex.current = index
        gsap.fromTo(
          surroundings,
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'none', clearProps: 'opacity' },
        )
        gsap.fromTo(
          frame,
          { opacity: 0 },
          {
            opacity: 1,
            duration: lessMotion ? 0.28 : 0.14,
            ease: 'none',
            clearProps: 'opacity',
          },
        )
        gsap.fromTo(frame, onPage, {
          ...inViewer,
          duration: 0.42,
          ease: EASE.out,
          clearProps: 'transform',
        })
      } else {
        gsap.to(surroundings, { opacity: 0, duration: 0.28, ease: 'none' })
        gsap.to(frame, {
          opacity: 0,
          duration: lessMotion ? 0.28 : 0.12,
          delay: lessMotion ? 0 : 0.18,
          ease: 'none',
        })
        gsap.to(frame, {
          ...onPage,
          duration: 0.3,
          ease: EASE.move,
          onComplete: onExited,
        })
      }
    },
    { dependencies: [isOpen] },
  )

  useGSAP(
    () => {
      const previous = shownIndex.current
      shownIndex.current = index
      if (previous === null || previous === index) return

      // Next is always to the right, also from the last photo to the first
      const goesForward =
        index === previous + 1 || (index === 0 && previous !== 1)
      slideIn(frameRef.current, { goesForward, distance: 32 })
      // Keep the small one in view, so closing has somewhere to go back to
      getThumbnail()?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    },
    { dependencies: [index] },
  )

  return { viewerRef, frameRef }
}

/** How to move the frame so it covers the small photo on the page */
function getPlaceOnPage(
  frame: HTMLElement,
  thumbnail: HTMLElement | null | undefined,
) {
  const small = thumbnail?.getBoundingClientRect()
  const isOnScreen =
    !!small && small.bottom > 0 && small.top < window.innerHeight
  // Without somewhere to come from (or a photo that hasn't loaded, so it has no
  // size yet) it just grows a little
  if (frame.offsetWidth < 100 || !isOnScreen) return { scale: 0.96 }

  // The frame sits in the middle of the screen
  return {
    x: small.left + small.width / 2 - window.innerWidth / 2,
    y: small.top + small.height / 2 - window.innerHeight / 2,
    scale: small.width / frame.offsetWidth,
  }
}
