import { createFileRoute, redirect } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { MapsGlobal01Icon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { useSuspenseQuery } from '@tanstack/react-query'
import TripsSkeleton from '@/components/skeltons/TripsSkelton'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { TripList } from '@/components/trips/TripList'
import { TripsHero } from '@/components/trips/TripsHero'
import { Button } from '@/components/ui/button'
import { useGetTripsQueryOptions } from '@/hooks/api/useGetTrip'
import { statusConfig, statusOrder } from '@/config/StatusConfig'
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

/** Words for the count stickers in the header: "2 ongoing", "1 done" */
const countLabels: Record<string, string> = {
  ongoing: 'ongoing',
  planning: 'planning',
  completed: 'done',
}

function App() {
  const { data: trips, isError } = useSuspenseQuery(useGetTripsQueryOptions())

  if (isError) {
    return (
      <div className="space-y-5">
        <TripsHero />
        <p
          role="alert"
          className="rounded-2xl border-2 border-ink bg-rose-100 p-4 text-sm font-bold text-rose-950 shadow-pop-sm"
        >
          Couldn't load your trips. Reload the page.
        </p>
      </div>
    )
  }

  if (trips.length === 0) {
    return (
      <div className="space-y-5">
        {/* NoTrips has its own big "New trip" button */}
        <TripsHero showCreateButton={false} />
        <NoTrips />
      </div>
    )
  }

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
          // The stickers are a bit tighter than usual so all three fit in
          // one row on a phone
          <ul
            aria-label="Trip counts"
            className="flex flex-wrap gap-x-1.5 gap-y-2 sm:justify-end"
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

      <TripList trips={trips} />
    </div>
  )
}

/** Shown when the user has no trips at all. */
function NoTrips() {
  const openCreateTrip = useOpenCreateTrip()

  return (
    <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop sm:p-6">
      {/* Mango: the colour the "New trip" modal opens with */}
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
          <Button
            type="button"
            size="lg"
            aria-haspopup="dialog"
            onClick={openCreateTrip}
            className="mt-6"
          >
            <HugeiconsIcon
              icon={PlusSignIcon}
              strokeWidth={2.5}
              className="motion-safe:group-hover/button:rotate-90"
            />
            New trip
          </Button>
        </div>
      </div>
    </section>
  )
}

export default App
