import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, PinLocation02Icon } from '@hugeicons/core-free-icons'
import type { Trip } from '@/hooks/api/useGetTrip'
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@/components/ui/avatar'
import { useCursorDrift } from '@/components/motion/useCursorDrift'
import { CoverStickers, TripCover } from '@/components/trip-hero/TripCover'
import { pickPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import getInitials from '@/utils/getInitials'

/*
 * A trip card styled like a pop-art travel postcard with a ticket stub. The
 * trip's photo (or bright pattern) fills the whole card, with the status and
 * the countdown in the corners, then the title, and the dates and travellers
 * at the bottom. The trip's own page starts with the same cover (see TripCover).
 *
 * Under the mouse it's picked up like a real card: it lifts and tilts, the photo
 * zooms and drifts, and the small parts lean along.
 */

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function TripDates({
  start,
  end,
}: {
  start: string | null
  end: string | null
}) {
  if (!start) {
    return (
      <span className="text-xs font-extrabold text-current/85 uppercase">
        No dates yet
      </span>
    )
  }

  return (
    <span className="flex items-center gap-1.5 text-xs font-extrabold whitespace-nowrap uppercase">
      {formatDay(start)}
      {end && (
        <>
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            size={12}
            strokeWidth={2.5}
            className="text-current/60 transition-transform duration-300 motion-safe:group-hover:translate-x-0.5"
          />
          {formatDay(end)}
        </>
      )}
    </span>
  )
}

function TripMembers({ members }: { members: Trip['members'] }) {
  if (members.length === 0) return null

  return (
    // Small overlap and no white ring (the ink border already separates
    // them), so the next avatar doesn't cover the initials. On hover they
    // spread out: the further from the edge, the more they move.
    <AvatarGroup
      className={cn(
        'shrink-0 -space-x-1.5 *:transition-transform *:duration-300 *:data-[slot=avatar]:ring-0',
        'motion-safe:group-hover:*:nth-last-2:-translate-x-0.75',
        'motion-safe:group-hover:*:nth-last-3:-translate-x-1.5',
        'motion-safe:group-hover:*:nth-last-4:-translate-x-2.25',
      )}
    >
      {members.slice(0, 3).map(({ user }) => (
        <Avatar key={user.id} className="size-7 border-2 border-ink bg-white">
          <AvatarImage src={user.image} alt={user.name} />
          {/* Each person keeps the same colour everywhere in the app */}
          <AvatarFallback
            className={cn(
              'text-[10px] font-bold text-ink',
              pickPalette(user.id).soft,
            )}
          >
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
      ))}
      {members.length > 3 && (
        <AvatarGroupCount className="size-7 border-2 border-ink bg-white text-[10px] font-bold text-ink ring-0">
          +{members.length - 3}
        </AvatarGroupCount>
      )}
    </AvatarGroup>
  )
}

// memo: choosing a filter only hides some cards, so there's no need to render
// them all again
export const TripCard = memo(function TripCard({ trip }: { trip: Trip }) {
  const drift = useCursorDrift<HTMLAnchorElement>()

  return (
    <Link
      to="/trips/$id"
      params={{ id: String(trip.id) }}
      className="group block h-full rounded-3xl outline-none"
      {...drift}
    >
      <article
        className={cn(
          'h-full overflow-hidden rounded-3xl border-2 border-ink bg-ink',
          // Hard "sticker" shadow that grows when you hover and shrinks when you press
          'shadow-pop transition-[translate,rotate,box-shadow] duration-300',
          'group-hover:shadow-pop-lg motion-safe:group-hover:-translate-y-1',
          // Neighbouring cards tilt opposite ways, so the list feels hand-placed
          trip.id % 2 === 0
            ? 'motion-safe:group-hover:-rotate-1'
            : 'motion-safe:group-hover:rotate-1',
          'group-active:shadow-pop-sm group-active:duration-75 motion-safe:group-active:translate-y-0.5',
          'group-focus-visible:ring-4 group-focus-visible:ring-sky-300/70',
        )}
      >
        <TripCover
          trip={trip}
          top={<CoverStickers trip={trip} />}
          className="h-full"
        >
          {/* Title, place and description (dir="auto" for Arabic/Kurdish text) */}
          <div className="flex flex-col gap-1.5 px-5 pb-4">
            <h3
              dir="auto"
              className="line-clamp-2 text-2xl leading-tight font-black wrap-break-word"
            >
              {trip.title}
            </h3>
            {trip.destination && (
              // dir="auto" on the whole row, so for a right-to-left place the
              // pin moves to the right of the name too
              <p
                dir="auto"
                className="flex items-center gap-1 text-sm font-semibold"
              >
                <HugeiconsIcon
                  icon={PinLocation02Icon}
                  size={14}
                  strokeWidth={2.5}
                  className="shrink-0 transition-transform duration-300 motion-safe:group-hover:-translate-y-0.5"
                />
                <span className="truncate">{trip.destination}</span>
              </p>
            )}
            {trip.description && (
              <p
                dir="auto"
                className="line-clamp-2 text-sm wrap-break-word text-current/85"
              >
                {trip.description}
              </p>
            )}
          </div>

          {/* Ticket stub */}
          <div
            aria-hidden="true"
            className="mx-5 border-t-2 border-dashed border-current/30"
          />
          <div className="flex items-center justify-between gap-3 px-5 py-3.5">
            <TripDates start={trip.startDate} end={trip.endDate} />
            <TripMembers members={trip.members} />
          </div>
        </TripCover>
      </article>
    </Link>
  )
})
