import { HugeiconsIcon } from '@hugeicons/react'
import { MapsGlobal01Icon } from '@hugeicons/core-free-icons'
import { useState } from 'react'
import type { Trip } from '@/hooks/api/useGetTrip'
import { TripCard } from '@/components/TripCard'
import { AnimatedList } from '@/components/motion/AnimatedList'
import { SlidingIndicator } from '@/components/motion/SlidingIndicator'
import { useArrival } from '@/components/motion/pageTransition'
import { Pattern } from '@/components/pop/Pattern'
import { useFilterAnimation } from '@/components/trips/useFilterAnimation'
import { statusOrder } from '@/config/StatusConfig'
import { cn } from '@/lib/utils'

/** `chip` is the filter's colour while it's selected, `tint` its empty panel */
const FILTERS = [
  { value: 'all', label: 'All', chip: 'bg-yellow-300', tint: 'bg-yellow-50' },
  {
    value: 'ongoing',
    label: 'Ongoing',
    chip: 'bg-emerald-200',
    tint: 'bg-emerald-50',
  },
  {
    value: 'planning',
    label: 'Planning',
    chip: 'bg-amber-200',
    tint: 'bg-amber-50',
  },
  {
    value: 'completed',
    label: 'Completed',
    chip: 'bg-violet-200',
    tint: 'bg-violet-50',
  },
] as const

type Filter = (typeof FILTERS)[number]['value']

/** The status filters and the trip cards on the home page. */
export function TripList({ trips }: { trips: Array<Trip> }) {
  const [filter, setFilter] = useState<Filter>('all')
  const listRef = useArrival<HTMLDivElement>((list) =>
    list.querySelectorAll('li'),
  )
  const rememberCards = useFilterAnimation(listRef, filter)

  const cards = statusOrder.flatMap((status) =>
    trips.filter((trip) => trip.status === status),
  )
  const shown = cards.filter(
    (trip) => filter === 'all' || trip.status === filter,
  )

  return (
    <>
      <div
        role="group"
        aria-label="Filter trips by status"
        className="relative isolate flex flex-wrap items-center gap-2"
      >
        <SlidingIndicator
          active={filter}
          itemSelector="[aria-pressed=true]"
          className={cn(
            'z-10 rounded-full border-2 border-ink shadow-pop-sm transition-colors duration-300',
            FILTERS.find(({ value }) => value === filter)?.chip,
          )}
        />
        {FILTERS.map(({ value, label }) => (
          <FilterChip
            key={value}
            label={label}
            isActive={filter === value}
            onClick={() => {
              if (filter === value) return
              rememberCards()
              setFilter(value)
            }}
          />
        ))}
      </div>

      <div ref={listRef}>
        {/* Every card stays on the page and the filter only hides some of them,
            so they can move to their new places (see useFilterAnimation). The
            list itself animates trips that come and go, like a deleted one. */}
        <AnimatedList className="relative grid grid-cols-1 gap-5 md:grid-cols-2">
          {cards.map((trip) => {
            const place = shown.indexOf(trip)
            // On phones, a little extra space before the first card of the
            // next status
            const startsGroup =
              place > 0 && shown[place - 1].status !== trip.status

            return (
              <li
                key={trip.id}
                className={cn(
                  place === -1 && 'hidden',
                  startsGroup && 'max-md:mt-3',
                )}
              >
                <TripCard trip={trip} />
              </li>
            )
          })}

          {FILTERS.map(({ value, label, tint }) => {
            const isEmpty =
              value !== 'all' && !cards.some((trip) => trip.status === value)
            if (!isEmpty) return null

            return (
              <li
                key={value}
                className={cn('md:col-span-2', filter !== value && 'hidden')}
              >
                <NoMatchingTrips label={label} tint={tint} />
              </li>
            )
          })}
        </AnimatedList>
      </div>
    </>
  )
}

/**
 * One filter, a pill you can press. It has three layers: the white pill at the
 * bottom, the text on top, and the coloured highlight slides in between them.
 */
function FilterChip({
  label,
  isActive,
  onClick,
}: {
  label: string
  isActive: boolean
  onClick: () => void
}) {
  // Pressed in a little. On both layers instead of on the button, because a
  // button with a transform would keep its layers together above the highlight.
  const press =
    'transition motion-safe:group-active/chip:scale-95 group-active/chip:duration-75'

  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className="group/chip relative inline-flex min-h-10 items-center rounded-full px-3 py-1.5 outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70 md:min-h-0 md:px-3.5"
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 z-0 rounded-full border-2 border-ink bg-white',
          !isActive && 'group-hover/chip:bg-yellow-100',
          press,
        )}
      />
      {/* On phones the pill is at least 40px tall so it's easy to tap, with
          smaller text so all four fit in a row */}
      <span
        className={cn(
          'relative z-20 border-2 border-transparent text-[11px] font-extrabold text-ink uppercase md:text-xs',
          press,
        )}
      >
        {label}
      </span>
    </button>
  )
}

/** Shown when the chosen filter has no trips, e.g. "No completed trips". */
function NoMatchingTrips({ label, tint }: { label: string; tint: string }) {
  return (
    <div className="rounded-2xl border-2 border-ink bg-white p-3 shadow-pop-sm">
      <div
        className={cn(
          'relative overflow-hidden rounded-xl px-4 py-8 text-center',
          tint,
        )}
      >
        <Pattern name="dots" className="text-ink/[0.07]" />
        <div className="relative flex flex-col items-center">
          <div className="flex size-10 rotate-3 items-center justify-center rounded-xl border-2 border-ink bg-white shadow-pop-sm">
            <HugeiconsIcon
              icon={MapsGlobal01Icon}
              size={20}
              strokeWidth={2}
              className="text-ink"
            />
          </div>
          <p className="mt-3 text-base font-black text-ink">
            No {label.toLowerCase()} trips
          </p>
        </div>
      </div>
    </div>
  )
}
