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
import { statusConfig } from '@/config/StatusConfig'
import { cn } from '@/lib/utils'
import { daysUntilStart } from '@/utils/daysUntilStart'
import getInitials from '@/utils/getInitials'

/*
 * A trip card styled like a pop-art travel postcard with a ticket stub:
 * a bright cover with a status sticker, a countdown and an emoji, then the
 * title, and the dates and travellers at the bottom.
 */

const MS_PER_DAY = 1000 * 60 * 60 * 24

/** Bright cover colours. A trip always gets the same one (picked by its id). */
const COVER_COLORS = [
  'from-amber-300 to-orange-400',
  'from-pink-300 to-rose-400',
  'from-cyan-300 to-sky-400',
  'from-lime-300 to-emerald-400',
  'from-violet-300 to-fuchsia-400',
  'from-yellow-200 to-amber-400',
]

/** Soft colours for avatars that have no photo. */
const AVATAR_COLORS = [
  'bg-amber-200',
  'bg-pink-200',
  'bg-sky-200',
  'bg-lime-200',
  'bg-violet-200',
]

/** Emoji guessed from words in the trip (English only; others get a fallback). */
const EMOJI_BY_KEYWORD: Array<[RegExp, string]> = [
  [/\b(mountains?|hik(e|es|ing)|trek(s|king)?|peaks?|summit)\b/i, '🏔️'],
  [/\b(beach(es)?|sea|islands?|coast|ocean)\b/i, '🏝️'],
  [/\b(camp(ing)?|tents?|forest|lake)\b/i, '🏕️'],
  [/\b(ski(ing)?|snow|winter)\b/i, '🏂'],
  [/\b(desert|dunes?|pyramids?)\b/i, '🏜️'],
  [/\b(road|drive|driving)\b/i, '🚐'],
  [/\b(food|eat(ing)?|tasting)\b/i, '🍜'],
]
const FALLBACK_EMOJI = ['🧳', '🗺️', '✈️', '🎒', '📸', '🌍']

function pickEmoji(trip: Trip): string {
  // The title wins over the destination, which wins over the description
  for (const text of [trip.title, trip.destination, trip.description]) {
    const match = EMOJI_BY_KEYWORD.find(([pattern]) => pattern.test(text))
    if (match) return match[1]
  }
  return FALLBACK_EMOJI[trip.id % FALLBACK_EMOJI.length]
}

/** The big line on the cover: "12 days to go", "Day 3 of 6", "6 days of memories"… */
function getTripMoment(trip: Trip): { big: string; small: string } {
  const start = trip.startDate ? new Date(trip.startDate) : null
  const end = trip.endDate ? new Date(trip.endDate) : null
  const totalDays =
    start && end
      ? Math.max(
          1,
          Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1,
        )
      : null

  if (trip.status === 'ongoing') {
    if (!start) return { big: 'Now', small: 'on the road' }
    const day = Math.max(
      1,
      Math.floor((Date.now() - start.getTime()) / MS_PER_DAY) + 1,
    )
    return totalDays
      ? { big: `Day ${Math.min(day, totalDays)}`, small: `of ${totalDays}` }
      : { big: `Day ${day}`, small: 'on the road' }
  }

  if (trip.status === 'completed') {
    if (!totalDays) return { big: 'Done', small: 'memories made' }
    return {
      big: String(totalDays),
      small: totalDays === 1 ? 'day of memories' : 'days of memories',
    }
  }

  // Planning (and anything else): count down to the start
  const days = daysUntilStart(trip.startDate)
  if (days === null) return { big: 'TBD', small: 'pick some dates' }
  if (days === 0) return { big: 'Today', small: 'adventure starts' }
  return { big: String(days), small: days === 1 ? 'day to go' : 'days to go' }
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

/** A tilted sticker that says where the trip is at. */
function StatusSticker({ status }: { status: string }) {
  const c = statusConfig[status] ?? statusConfig.planning

  return (
    <span className="inline-flex w-fit -rotate-3 items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-white px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider text-zinc-900 uppercase shadow-[2px_2px_0_0_#18181b] transition-transform duration-300 motion-safe:group-hover:rotate-2">
      <span className="relative flex size-2">
        {c.pulse && (
          <span
            className={cn(
              'absolute inline-flex size-full animate-ping rounded-full opacity-75',
              c.dot,
            )}
          />
        )}
        <span
          className={cn('relative inline-flex size-2 rounded-full', c.dot)}
        />
      </span>
      {c.label}
    </span>
  )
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
      <span className="text-xs font-extrabold tracking-wider text-zinc-400 uppercase">
        Dates TBD
      </span>
    )
  }

  return (
    <span className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider whitespace-nowrap text-zinc-900 uppercase">
      {formatDay(start)}
      {end && (
        <>
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            size={12}
            strokeWidth={2.5}
            className="text-zinc-400"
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
    // Smaller overlap and no white ring (the black border already separates
    // them), so the next avatar doesn't cover the initials
    <AvatarGroup className="shrink-0 -space-x-1.5 *:data-[slot=avatar]:ring-0">
      {members.slice(0, 3).map(({ user }, i) => (
        <Avatar key={user.id} className="size-7 border-2 border-zinc-900">
          <AvatarImage src={user.image} alt={user.name} />
          <AvatarFallback
            className={cn(
              'text-[10px] font-bold text-zinc-900',
              AVATAR_COLORS[i % AVATAR_COLORS.length],
            )}
          >
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
      ))}
      {members.length > 3 && (
        <AvatarGroupCount className="size-7 border-2 border-zinc-900 bg-white text-[10px] font-bold text-zinc-900 ring-0">
          +{members.length - 3}
        </AvatarGroupCount>
      )}
    </AvatarGroup>
  )
}

export function TripCard({
  trip,
  index = 0,
}: {
  trip: Trip
  /** Position in the list, used to make the cards pop in one after another */
  index?: number
}) {
  const moment = getTripMoment(trip)

  return (
    <Link
      to="/trips/$id"
      params={{ id: String(trip.id) }}
      // Pop in when the list appears (skipped if the user prefers less motion)
      className="group block h-full rounded-3xl outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:slide-in-from-bottom-4 motion-safe:animation-duration-500 motion-safe:fill-mode-both"
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      <article
        className={cn(
          'flex h-full flex-col overflow-hidden rounded-3xl border-2 border-zinc-900 bg-white',
          // Hard "sticker" shadow that grows when you hover and shrinks when you press
          'shadow-[4px_4px_0_0_#18181b] transition-[translate,rotate,box-shadow] duration-200 ease-out',
          'group-hover:shadow-[8px_8px_0_0_#18181b] motion-safe:group-hover:-translate-y-1',
          // Neighbouring cards tilt opposite ways, so the list feels hand-placed
          trip.id % 2 === 0
            ? 'motion-safe:group-hover:-rotate-1'
            : 'motion-safe:group-hover:rotate-1',
          'group-active:shadow-[2px_2px_0_0_#18181b] motion-safe:group-active:translate-y-0.5',
          'group-focus-visible:ring-4 group-focus-visible:ring-sky-400',
        )}
      >
        {/* Cover */}
        <div
          className={cn(
            'relative h-36 shrink-0 bg-linear-to-br',
            COVER_COLORS[trip.id % COVER_COLORS.length],
          )}
        >
          {/* Polka dots */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(rgb(24_24_27/0.16)_1.5px,transparent_1.5px)] bg-size-[14px_14px]"
          />

          <div className="relative flex h-full flex-col justify-between p-4">
            <StatusSticker status={trip.status} />
            <p className="text-zinc-950">
              <span className="block text-4xl leading-none font-black tracking-tight">
                {moment.big}
              </span>
              <span className="mt-1 block text-xs font-extrabold tracking-widest uppercase">
                {moment.small}
              </span>
            </p>
          </div>

          <span
            aria-hidden="true"
            className="absolute right-4 bottom-3 text-6xl leading-none drop-shadow-[2px_3px_0_rgb(24_24_27/0.25)] transition-transform duration-300 select-none motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:rotate-12"
          >
            {pickEmoji(trip)}
          </span>
        </div>

        {/* Title, place and description (dir="auto" for Arabic/Kurdish text) */}
        <div className="flex flex-1 flex-col gap-1.5 border-t-2 border-zinc-900 p-5">
          <h3
            dir="auto"
            className="line-clamp-2 text-xl leading-tight font-black tracking-tight text-zinc-950"
          >
            {trip.title}
          </h3>
          {trip.destination && (
            <p className="flex items-center gap-1 text-sm font-semibold text-zinc-600">
              <HugeiconsIcon
                icon={PinLocation02Icon}
                size={14}
                strokeWidth={2.5}
                className="shrink-0"
              />
              <span dir="auto" className="truncate">
                {trip.destination}
              </span>
            </p>
          )}
          {trip.description && (
            <p dir="auto" className="line-clamp-2 text-sm text-zinc-500">
              {trip.description}
            </p>
          )}
        </div>

        {/* Ticket stub */}
        <div
          aria-hidden="true"
          className="mx-5 border-t-2 border-dashed border-zinc-900/20"
        />
        <div className="flex items-center justify-between gap-3 px-5 py-3.5">
          <TripDates start={trip.startDate} end={trip.endDate} />
          <TripMembers members={trip.members} />
        </div>
      </article>
    </Link>
  )
}
