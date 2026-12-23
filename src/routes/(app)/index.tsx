import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight02Icon,
  Calendar02Icon,
  MapsGlobal01Icon,
  PinLocation02Icon,
} from '@hugeicons/core-free-icons'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@/components/ui/avatar'
import { daysUntilStart } from '@/utils/daysUntilStart'
import TripsSkeleton from '@/components/skeltons/TripsSkelton'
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

/** StatusBadge */
function StatusBadge({ status }: { status: string }) {
  const c = statusConfig[status] ?? statusConfig.planning

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${c.badgeBg} ${c.badgeText}`}
    >
      {status === 'completed' ? (
        <svg className="h-2 w-2 shrink-0" viewBox="0 0 12 12" fill="none">
          <circle cx="6" cy="6" r="6" className="fill-violet-500" />
          <path
            d="M3.5 6l1.8 1.8 3.2-3.2"
            stroke="white"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <span className="relative flex h-2 w-2 shrink-0">
          {c.pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full ${c.dot} opacity-60`}
            />
          )}
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${c.dot}`}
          />
        </span>
      )}
      {c.label}
    </div>
  )
}

/** Trip card  */
function TripCard({ trip }: { trip: any }) {
  const days = daysUntilStart(trip.startDate)
  const c = statusConfig[trip.status]
  const showDays = days !== null && days > 0

  return (
    <Link
      className="block h-full w-full"
      to="/trips/$id"
      params={{ id: trip.id.toString() }}
    >
      {/* h-full + flex-col: cards side by side in the grid get the same height */}
      <div
        className={`group flex h-full w-full flex-col rounded-2xl border ${c.cardBorder} ${c.cardBg} ${c.cardShadow} p-5 hover:brightness-[0.98] transition-all`}
      >
        {/* Grows to fill spare height, which keeps the footer at the bottom */}
        <div className="flex-1">
          {/* Header */}
          <div className="flex justify-between items-start gap-4">
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="text-base font-semibold tracking-tight truncate text-zinc-900">
                {trip.title}
              </h3>
              {trip.destination && (
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs font-medium">
                  <HugeiconsIcon
                    icon={PinLocation02Icon}
                    size={13}
                    strokeWidth={2}
                  />
                  <span>{trip.destination}</span>
                </div>
              )}
            </div>

            {showDays ? (
              <div
                className={`shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/70 border ${c.cardBorder}`}
              >
                <span className="text-xs font-medium text-zinc-500">
                  Starts in
                </span>
                <span className={`text-xs font-bold text-zinc-800`}>
                  {days}d
                </span>
              </div>
            ) : (
              <StatusBadge status={trip.status} />
            )}
          </div>

          {/* Description */}
          {trip.description && (
            <p className="mt-2.5 text-sm text-zinc-400 line-clamp-1">
              {trip.description}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3.5 border-t border-white/70">
          <div className="flex items-center gap-2 min-w-0">
            {/* Date range */}
            {trip.startDate && (
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <HugeiconsIcon
                  icon={Calendar02Icon}
                  size={13}
                  strokeWidth={2}
                />
                <span className="font-medium text-zinc-600">
                  {new Date(trip.startDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                {trip.endDate && (
                  <>
                    <HugeiconsIcon
                      icon={ArrowRight02Icon}
                      size={11}
                      strokeWidth={2}
                      className="text-zinc-300"
                    />
                    <span className="font-medium text-zinc-600">
                      {new Date(trip.endDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </>
                )}
              </div>
            )}

            {showDays && <StatusBadge status={trip.status} />}
          </div>

          {/* Members */}
          {trip.members.length > 0 && (
            <AvatarGroup>
              {trip.members.slice(0, 3).map((member: any) => {
                const user = member.user
                const initials = user.name
                  ? user.name
                      .split(' ')
                      .map((n: string) => n[0])
                      .join('')
                      .slice(0, 2)
                  : '?'
                return (
                  <Avatar
                    key={user.id}
                    className="w-6 h-6 border-2 border-white"
                  >
                    <AvatarImage
                      src={user.image ?? undefined}
                      alt={user.name}
                    />
                    <AvatarFallback className="text-[10px]">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                )
              })}
              {trip.members.length > 3 && (
                <AvatarGroupCount>+{trip.members.length - 3}</AvatarGroupCount>
              )}
            </AvatarGroup>
          )}
        </div>
      </div>
    </Link>
  )
}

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
      <div className="space-y-8 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
        {Object.entries(grouped).map(([status, group]) => {
          return (
            <div key={status} className="grid gap-3 md:contents">
              {group.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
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
