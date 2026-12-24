import { createFileRoute, redirect } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { MapsGlobal01Icon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import TripsSkeleton from '@/components/skeltons/TripsSkelton'
import { TripCard } from '@/components/TripCard'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { TripsHero } from '@/components/trips/TripsHero'
import { Button } from '@/components/ui/button'
import { useGetTripsQueryOptions } from '@/hooks/api/useGetTrip'
import { statusConfig } from '@/config/StatusConfig'
import { useOpenCreateTrip } from '@/hooks/useCreateTripModal'
import { getPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/(app)/')({
  beforeLoad: ({ context }) => {
    if (!context.auth.isAuthenticated && !context.auth.isLoading) {
      throw redirect({ to: '/auth/login' })
    }
  },
  component: App,
  pendingComponent: () => <TripsSkeleton />,
})

const statusOrder = ['ongoing', 'planning', 'completed']
const filterOptions = ['All', 'Ongoing', 'Planning', 'Completed']

/** Words for the count stickers in the header: "2 ongoing", "1 done" */
const countLabels: Record<string, string> = {
  ongoing: 'ongoing',
  planning: 'planning',
  completed: 'done',
}

/**
 * Colours for each filter: the chip's fill while it is selected, and the
 * pale panel shown when that filter has no trips.
 */
const filterColors: Record<string, { chip: string; tint: string }> = {
  All: { chip: 'bg-yellow-300', tint: 'bg-yellow-50' },
  Ongoing: { chip: 'bg-emerald-200', tint: 'bg-emerald-50' },
  Planning: { chip: 'bg-amber-200', tint: 'bg-amber-50' },
  Completed: { chip: 'bg-violet-200', tint: 'bg-violet-50' },
}

function App() {
  const {
    data: trips,
    isError,
    error,
  } = useSuspenseQuery(useGetTripsQueryOptions())
  const [activeFilter, setActiveFilter] = useState('All')

  if (isError) {
    return (
      <div className="space-y-5">
        <TripsHero />
        <p
          role="alert"
          className="rounded-2xl border-2 border-ink bg-rose-100 p-4 text-sm font-bold text-rose-950 shadow-pop-sm"
        >
          Error: {error.message}
        </p>
      </div>
    )
  }

  if (trips.length === 0) {
    return (
      <div className="space-y-5">
        {/* NoTrips has its own big "Plan a trip" button */}
        <TripsHero showCreateButton={false} />
        <NoTrips />
      </div>
    )
  }

  const filteredTrips =
    activeFilter === 'All'
      ? trips
      : trips.filter(
          (t) => t.status.toLowerCase() === activeFilter.toLowerCase(),
        )

  const grouped = statusOrder.reduce<Record<string, typeof trips>>(
    (acc, status) => {
      const group = filteredTrips.filter((t) => t.status === status)
      if (group.length > 0) acc[status] = group
      return acc
    },
    {},
  )
  // Cards in display order, so each one knows when to pop in
  const visibleTrips = Object.values(grouped).flat()

  // How many trips have each status, for the stickers in the header
  const counts = statusOrder
    .map((status) => ({
      status,
      count: trips.filter((t) => t.status === status).length,
    }))
    .filter(({ count }) => count > 0)

  return (
    <div className="space-y-5">
      <TripsHero>
        {counts.length > 0 && (
          // A row on phones, a little stack on the right from sm up.
          // The stickers are a bit tighter than usual so all three fit in
          // one row on a phone.
          <ul
            aria-label="Trip counts"
            className="flex flex-wrap gap-x-1.5 gap-y-2 sm:flex-col sm:items-end"
          >
            {counts.map(({ status, count }, i) => (
              <li key={status}>
                <Sticker
                  tilt={i % 2 === 0 ? 'right' : 'left'}
                  className="gap-1 px-2"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'size-2 rounded-full',
                      statusConfig[status].dot,
                    )}
                  />
                  {count} {countLabels[status]}
                </Sticker>
              </li>
            ))}
          </ul>
        )}
      </TripsHero>

      <div
        role="group"
        aria-label="Filter trips by status"
        className="flex flex-wrap items-center gap-2"
      >
        {filterOptions.map((filter) => {
          const isActive = activeFilter === filter

          return (
            <button
              key={filter}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveFilter(filter)}
              className={cn(
                // Sticker-style pill. On phones it is at least 40px tall so
                // it's easy to tap, with smaller text so all four fit in a row.
                'min-h-10 rounded-full border-2 border-ink px-3 py-1.5 text-[11px] font-extrabold text-ink uppercase md:min-h-0 md:px-3.5 md:text-xs',
                'transition-[background-color,box-shadow] outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70',
                isActive
                  ? cn(filterColors[filter].chip, 'shadow-pop-sm')
                  : 'bg-white hover:bg-yellow-100',
              )}
            >
              {filter}
            </button>
          )
        })}
      </div>

      {/* Groups. On phones they stack, with extra space between groups.
          From md up, `md:contents` makes each group wrapper disappear from the
          layout, so all cards fill one two-column grid (still in status
          order) instead of leaving half-empty rows after small groups. */}
      <div className="space-y-8 md:grid md:grid-cols-2 md:gap-5 md:space-y-0">
        {Object.entries(grouped).map(([status, group]) => {
          return (
            <div key={status} className="grid gap-5 md:contents">
              {group.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  index={visibleTrips.indexOf(trip)}
                />
              ))}
            </div>
          )
        })}

        {filteredTrips.length === 0 && (
          <NoMatchingTrips filter={activeFilter} />
        )}
      </div>
    </div>
  )
}

/** Shown when the user has no trips at all. */
function NoTrips() {
  const openCreateTrip = useOpenCreateTrip()

  return (
    <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop sm:p-6">
      {/* Mango: the colour the "Plan a trip" modal opens with */}
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl px-6 py-12 text-center',
          getPalette('mango').tint,
        )}
      >
        <Pattern name="sparkles" scale={1.25} className="text-ink/[0.06]" />
        <div className="relative flex flex-col items-center">
          <div className="flex size-14 -rotate-3 items-center justify-center rounded-2xl border-2 border-ink bg-amber-300 shadow-pop-sm">
            <HugeiconsIcon
              icon={MapsGlobal01Icon}
              size={28}
              strokeWidth={2}
              className="text-ink"
            />
          </div>
          <h2 className="mt-5 text-2xl font-black text-ink">No trips yet</h2>
          <p className="mt-1.5 max-w-sm text-sm text-balance text-ink/70">
            Your next adventure is one click away. Start planning!
          </p>
          <Button
            type="button"
            size="lg"
            aria-haspopup="dialog"
            onClick={openCreateTrip}
            className="mt-6"
          >
            <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2.5} />
            Plan a trip
          </Button>
        </div>
      </div>
    </section>
  )
}

/** Shown when the chosen filter has no trips, e.g. "No completed trips". */
function NoMatchingTrips({ filter }: { filter: string }) {
  return (
    // Spans both columns of the desktop grid
    <div className="rounded-2xl border-2 border-ink bg-white p-3 shadow-pop-sm md:col-span-2">
      <div
        className={cn(
          'relative overflow-hidden rounded-xl px-4 py-8 text-center',
          filterColors[filter].tint,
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
            No {filter.toLowerCase()} trips
          </p>
          <p className="mt-0.5 text-sm text-ink/70">
            Try another filter to see the rest of your trips.
          </p>
        </div>
      </div>
    </div>
  )
}

export default App
