import { createFileRoute, redirect } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { MapsGlobal01Icon } from '@hugeicons/core-free-icons'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import TripsSkeleton from '@/components/skeltons/TripsSkelton'
import { TripCard } from '@/components/TripCard'
import { useGetTripsQueryOptions } from '@/hooks/api/useGetTrip'
import { statusConfig } from '@/config/StatusConfig'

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

function App() {
  const {
    data: trips,
    isError,
    error,
  } = useSuspenseQuery(useGetTripsQueryOptions())
  const [activeFilter, setActiveFilter] = useState('All')

  if (isError) return <p>Error: {error.message}</p>

  if (trips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-100">
          <HugeiconsIcon
            icon={MapsGlobal01Icon}
            size={24}
            strokeWidth={1.5}
            className="text-zinc-400"
          />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-zinc-800">No trips yet</p>
          <p className="text-xs text-zinc-400 max-w-[200px]">
            Your next adventure is one click away. Start planning!
          </p>
        </div>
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

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-1.5 flex-wrap">
        {filterOptions.map((filter) => {
          const isActive = activeFilter === filter
          const statusKey = filter.toLowerCase()
          const c = statusConfig[statusKey]

          const activeClasses =
            filter === 'All'
              ? 'border-zinc-300 bg-zinc-200/80 text-zinc-800'
              : c
                ? `${c.cardBorder} ${c.cardBg} ${c.badgeText}`
                : 'border-zinc-300 bg-zinc-200/80 text-zinc-800'

          return (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                isActive
                  ? activeClasses
                  : 'border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-50'
              }`}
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
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-center md:col-span-2">
            <p className="text-sm font-medium text-zinc-400">
              No {activeFilter.toLowerCase()} trips
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
