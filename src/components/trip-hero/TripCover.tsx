import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Trip } from '@/hooks/api/useGetTrip'
import { FadeInImage } from '@/components/motion/FadeInImage'
import { Pattern } from '@/components/pop/Pattern'
import { StatusSticker } from '@/components/pop/StatusSticker'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { getTripMoment } from '@/utils/tripMoment'

/**
 * The background of a trip's card, page header and diary ticket: the trip's
 * cover photo, tinted with the trip's colour and pattern. A trip without a
 * photo gets the colour and pattern alone.
 *
 * `top` sits in the upper corners, on the clear part of the photo. `children`
 * sit below it, on a dark shade that keeps them readable on any photo. Text is
 * white on a photo and ink on a pattern, so don't give it a colour of its own:
 * use text-current/85, border-current/30 and so on for softer shades.
 *
 * Inside an element with the `group` class, the photo zooms in on hover. The
 * `data-drift` parts can follow the mouse too: see motion/useCursorDrift.ts.
 */
export function TripCover({
  trip,
  top,
  children,
  className,
}: {
  trip: Pick<Trip, 'id' | 'coverImage'>
  top?: ReactNode
  children: ReactNode
  className?: string
}) {
  const { palette, pattern, patternScale } = getTripTheme(trip.id)

  // A photo that can't be loaded counts as no photo
  const [brokenPhoto, setBrokenPhoto] = useState<string | null>(null)
  const photo = trip.coverImage === brokenPhoto ? null : trip.coverImage

  return (
    <div
      className={cn(
        'relative isolate flex flex-col overflow-hidden bg-linear-to-br',
        palette.cover,
        photo ? 'text-white' : 'text-ink',
        className,
      )}
    >
      {photo ? (
        <>
          {/* A little larger than the cover, so drifting doesn't show its edge */}
          <div data-drift="-6" className="absolute -inset-2 -z-10">
            <FadeInImage
              src={photo}
              loading="lazy"
              onError={() => setBrokenPhoto(photo)}
              className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
            />
          </div>
          {/* The trip's colour, washed over the photo */}
          <div
            aria-hidden="true"
            className={cn(
              'absolute inset-0 -z-10 bg-linear-to-br mix-blend-soft-light',
              palette.cover,
            )}
          />
        </>
      ) : (
        // A soft "sun" in the corner
        <div
          aria-hidden="true"
          data-drift="8"
          className="absolute -top-14 -right-12 -z-10 size-44"
        >
          <div className="size-full rounded-full bg-white/30 transition-transform duration-500 motion-safe:group-hover:scale-110" />
        </div>
      )}
      {/* Fades out towards the text, so the lines don't get in its way */}
      <div className="absolute inset-0 -z-10 mask-b-from-20%">
        {/* seed: each trip has its own part of the pattern */}
        <Pattern
          name={pattern}
          seed={trip.id}
          scale={patternScale}
          className={photo ? 'text-white/25' : 'text-ink/15'}
        />
      </div>

      {/* With a photo there's room below the corners, to see a good part of it
          (less when there's no `top`, on the small diary tickets) */}
      <div
        className={cn(
          'flex flex-1 items-start justify-between gap-3 p-4 pb-6',
          photo && (top ? 'pb-[max(20%,7rem)]' : 'pb-16'),
        )}
      >
        {top}
      </div>
      <div className="relative">
        {photo && (
          // Fades in over the 4.5rem above the text
          <div
            aria-hidden="true"
            className={cn(
              'absolute inset-x-0 -top-18 bottom-0 -z-10 bg-linear-to-b from-transparent via-[4.5rem]',
              palette.shade,
            )}
          />
        )}
        {children}
      </div>
    </div>
  )
}

/** For a cover's `top`: the trip's status, and the countdown as a stamp. */
export function CoverStickers({ trip }: { trip: Trip }) {
  const moment = getTripMoment(trip)

  return (
    <>
      <div data-drift="3">
        <StatusSticker
          status={trip.status}
          className="transition-transform duration-300 motion-safe:group-hover:rotate-2"
        />
      </div>
      {moment && (
        <div data-drift="3">
          <p className="rotate-2 rounded-2xl border-2 border-ink bg-white px-3 py-1.5 text-center text-ink shadow-pop-sm transition-transform duration-300 motion-safe:group-hover:-rotate-1">
            <span className="block text-2xl leading-none font-black">
              {moment.big}
            </span>
            <span className="mt-0.5 block text-[11px] leading-tight font-extrabold uppercase">
              {moment.small}
            </span>
          </p>
        </div>
      )}
    </>
  )
}
