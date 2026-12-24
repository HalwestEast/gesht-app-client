import { useState } from 'react'
import type { Trip } from '@/hooks/api/useGetTrip'
import { Pattern } from '@/components/pop/Pattern'
import { StatusSticker } from '@/components/pop/StatusSticker'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { getTripMoment } from '@/utils/tripMoment'

/**
 * The top of a trip's card and of its page: the trip's cover photo, or its
 * colour and pattern when it has none, with the status sticker and the
 * countdown on top. Set the height with `className`.
 */
export function TripCover({
  trip,
  className,
}: {
  trip: Trip
  className?: string
}) {
  const { palette, pattern, patternScale } = getTripTheme(trip.id)
  const moment = getTripMoment(trip)

  // A photo that can't be loaded counts as no photo
  const [brokenPhoto, setBrokenPhoto] = useState<string | null>(null)
  const photo = trip.coverImage === brokenPhoto ? null : trip.coverImage

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-linear-to-br p-4',
        palette.cover,
        className,
      )}
    >
      {/* Also shows behind a photo while it loads.
          seed: each trip has its own part of the pattern */}
      <Pattern
        name={pattern}
        seed={trip.id}
        scale={patternScale}
        className="text-ink/15"
      />

      {photo ? (
        <img
          src={photo}
          alt=""
          loading="lazy"
          onError={() => setBrokenPhoto(photo)}
          className="absolute inset-0 size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
        />
      ) : (
        // A soft "sun" in the corner
        <div
          aria-hidden="true"
          className="absolute -top-14 -right-12 size-44 rounded-full bg-white/30 transition-transform duration-500 motion-safe:group-hover:scale-110"
        />
      )}

      <div className="relative flex h-full flex-col items-start justify-between">
        <StatusSticker
          status={trip.status}
          className="transition-transform duration-300 motion-safe:group-hover:rotate-2"
        />
        {photo ? (
          // On a white label like the sticker above it, so it's easy to read
          // whatever the photo looks like, and on one line, to hide less of it
          <p className="flex items-baseline gap-1.5 rounded-xl border-2 border-ink bg-white px-2.5 py-1 text-ink shadow-pop-sm">
            <span className="text-3xl leading-none font-black">
              {moment.big}
            </span>
            <span className="text-xs font-extrabold uppercase">
              {moment.small}
            </span>
          </p>
        ) : (
          <p className="text-ink">
            <span className="block text-4xl leading-none font-black">
              {moment.big}
            </span>
            <span className="mt-1 block text-xs font-extrabold uppercase">
              {moment.small}
            </span>
          </p>
        )}
      </div>
    </div>
  )
}
