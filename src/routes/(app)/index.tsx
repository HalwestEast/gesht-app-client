import { Link, createFileRoute } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { MapsIcon, PinLocation02Icon } from '@hugeicons/core-free-icons'
import { useSuspenseQuery } from '@tanstack/react-query'
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { daysUntilStart } from '@/utils/daysUntilStart'
import TripsSkeleton from '@/components/skeltons/TripsSkelton'
import { useGetTripsQueryOptions } from '@/hooks/api/useGetTrip'

export const Route = createFileRoute('/(app)/')({
  component: App,
  pendingComponent: () => <TripsSkeleton />,
})

function App() {
  const {
    data: trips,
    isError,
    error,
  } = useSuspenseQuery(useGetTripsQueryOptions())

  if (isError) return <p>Error: {error.message}</p>

  if (trips.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HugeiconsIcon icon={MapsIcon} />
          </EmptyMedia>
          <EmptyTitle>No Trips</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 w-full">
        {trips.map((trip) => {
          const days = daysUntilStart(trip.startDate)

          return (
            <Link
              key={trip.id}
              className="block w-full"
              to="/trips/$id"
              params={{ id: trip.id.toString() }}
            >
              <div className="group w-full rounded-2xl border border-border bg-background p-5 hover:shadow:sm">
                {/* Header: Title + Status */}
                <div className="flex justify-between items-start gap-4">
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-lg font-semibold tracking-tight truncate">
                      {trip.title}
                    </h3>

                    {trip.destination && (
                      <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium truncate">
                        <HugeiconsIcon
                          icon={PinLocation02Icon}
                          size={18}
                          strokeWidth={2}
                        />
                        <span>{trip.destination}</span>
                      </div>
                    )}
                  </div>

                  <Badge variant="outline" className="capitalize shrink-0">
                    {trip.status}
                  </Badge>
                </div>

                {/* Description */}
                {trip.description && (
                  <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
                    {trip.description}
                  </p>
                )}

                {/* Footer: Days + Members */}
                <div className="flex justify-between items-center mt-4">
                  {days !== null && days !== 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Starts in {days} day{days !== 1 ? 's' : ''}
                      </p>
                    </div>
                  )}

                  <div className="flex justify-end flex-1">
                    {trip.members.length > 0 && (
                      <AvatarGroup>
                        {trip.members.slice(0, 3).map((member) => {
                          const user = member.user
                          const initials = user.name
                            ? user.name
                                .split(' ')
                                .map((n) => n[0])
                                .join('')
                                .slice(0, 2)
                            : '?'

                          return (
                            <Avatar
                              key={user.id}
                              className="w-8 h-8 border ring-2 ring-background"
                            >
                              <AvatarImage
                                // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
                                src={user.image ?? undefined}
                                alt={user.name}
                              />
                              <AvatarFallback className="text-xs">
                                {initials}
                              </AvatarFallback>
                            </Avatar>
                          )
                        })}

                        {trip.members.length > 3 && (
                          <AvatarGroupCount>
                            +{trip.members.length - 3}
                          </AvatarGroupCount>
                        )}
                      </AvatarGroup>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function ExampleWrapper({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div className="bg-background w-full">
      <div
        data-slot="example-wrapper"
        className={cn(
          'mx-auto grid min-h-screen w-full max-w-5xl min-w-0 content-center items-start gap-8 p-4 pt-2 sm:gap-12 sm:p-6 md:grid-cols-2 md:gap-8 lg:p-12 2xl:max-w-6xl',
          className,
        )}
        {...props}
      />
    </div>
  )
}

function Example({
  title,
  children,
  className,
  containerClassName,
  ...props
}: React.ComponentProps<'div'> & {
  title?: string
  containerClassName?: string
}) {
  return (
    <div
      data-slot="example"
      className={cn(
        'mx-auto flex w-full max-w-lg min-w-0 flex-col gap-1 self-stretch lg:max-w-none',
        containerClassName,
      )}
      {...props}
    >
      {title && (
        <div className="text-muted-foreground px-1.5 py-2 text-xs font-medium">
          {title}
        </div>
      )}
      <div
        data-slot="example-content"
        className={cn(
          "bg-background text-foreground flex min-w-0 flex-1 flex-col items-start gap-6 border border-dashed p-4 sm:p-6 *:[div:not([class*='w-'])]:w-full",
          className,
        )}
      >
        {children}
      </div>
    </div>
  )
}

export { ExampleWrapper, Example }
