import { Link, createFileRoute } from '@tanstack/react-router'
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

export const Route = createFileRoute('/(app)/')({
  component: App,
  pendingComponent: () => <TripsSkeleton />,
})

/** Status config  */
const statusConfig: Record<
  string,
  {
    dot: string
    badgeBg: string
    badgeText: string
    cardBg: string
    cardBorder: string
    cardShadow: string
    daysColor: string
    pulse: boolean
    label: string
  }
> = {
  ongoing: {
    dot: 'bg-emerald-500',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    cardBg: 'bg-emerald-50/50',
    cardBorder: 'border-emerald-200/60',
    cardShadow:
      'shadow-[0_1px_4px_rgba(16,185,129,0.08),0_0_0_1px_rgba(16,185,129,0.06)]',
    daysColor: 'text-emerald-600',
    pulse: true,
    label: 'Ongoing',
  },
  planning: {
    dot: 'bg-amber-400',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    cardBg: 'bg-amber-50/50',
    cardBorder: 'border-amber-200/60',
    cardShadow:
      'shadow-[0_1px_4px_rgba(251,191,36,0.08),0_0_0_1px_rgba(251,191,36,0.06)]',
    daysColor: 'text-amber-600',
    pulse: false,
    label: 'Planning',
  },
  completed: {
    dot: 'bg-violet-500',
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-700',
    cardBg: 'bg-violet-50/40',
    cardBorder: 'border-violet-200/60',
    cardShadow:
      'shadow-[0_1px_4px_rgba(139,92,246,0.08),0_0_0_1px_rgba(139,92,246,0.06)]',
    daysColor: 'text-violet-600',
    pulse: false,
    label: 'Completed',
  },
  cancelled: {
    dot: 'bg-red-400',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-700',
    cardBg: 'bg-red-50/30',
    cardBorder: 'border-red-200/60',
    cardShadow:
      'shadow-[0_1px_4px_rgba(248,113,113,0.08),0_0_0_1px_rgba(248,113,113,0.06)]',
    daysColor: 'text-red-600',
    pulse: false,
    label: 'Cancelled',
  },
}

const statusOrder = ['ongoing', 'planning', 'completed', 'cancelled']
const filterOptions = ['All', 'Ongoing', 'Planning', 'Completed', 'Cancelled']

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
  const c = statusConfig[trip.status] ?? statusConfig.planning
  const showDays = days !== null && days > 0

  return (
    <Link
      className="block w-full"
      to="/trips/$id"
      params={{ id: trip.id.toString() }}
    >
      <div
        className={`group w-full rounded-2xl border ${c.cardBorder} ${c.cardBg} ${c.cardShadow} p-5 hover:brightness-[0.98] transition-all`}
      >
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
              <span className={`text-xs font-bold text-zinc-800`}>{days}d</span>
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
          return (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                isActive
                  ? 'border-zinc-300 bg-zinc-200/80 text-zinc-800'
                  : 'border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-50'
              }`}
            >
              {filter}
            </button>
          )
        })}
      </div>

      {/* Groups */}
      <div className="space-y-8">
        {Object.entries(grouped).map(([status, group]) => {
          const c = statusConfig[status] ?? statusConfig.planning
          return (
            <div key={status} className="space-y-3">
              {activeFilter === 'All' && (
                <div className="flex items-center gap-3 px-1">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                    {c.label}
                  </span>
                  <span className="text-[10px] font-semibold text-zinc-300">
                    {group.length}
                  </span>
                  <div className="flex-1 h-px bg-zinc-100" />
                </div>
              )}
              {group.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          )
        })}

        {filteredTrips.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-center">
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
