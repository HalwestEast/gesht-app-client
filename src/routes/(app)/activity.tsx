import { Link, createFileRoute } from '@tanstack/react-router'
import { useSuspenseInfiniteQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useInView } from 'react-intersection-observer'
import { toast } from 'sonner'
import { HugeiconsIcon } from '@hugeicons/react'
import { CheckmarkCircle02Icon, FlashIcon } from '@hugeicons/core-free-icons'
import { getActivityInfiniteQueryOptions } from '@/hooks/api/useActivity'
import { useInviteResponse } from '@/hooks/api/useInviteResponse'
import { useMarkNotificationsRead } from '@/hooks/api/useMarkNotificationsRead'
import { AnimatedList } from '@/components/motion/AnimatedList'
import { Arrival } from '@/components/motion/Arrival'
import { SmoothHeight } from '@/components/motion/SmoothHeight'
import { renderNotification } from '@/components/notifications/registry'
import { PageHero } from '@/components/pop/PageHero'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { ActivitySkeleton } from '@/components/skeltons/ActivitySkeleton'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/(app)/activity')({
  component: RouteComponent,
  pendingComponent: () => <ActivitySkeleton />,
})

/** Colours of the three "loading more" dots */
const DOT_COLORS = ['bg-violet-300', 'bg-fuchsia-300', 'bg-yellow-300']

interface InfiniteScrollSentinelProps {
  onIntersect: () => void
  isFetchingNextPage: boolean
  hasNextPage: boolean
}

function InfiniteScrollSentinel({
  onIntersect,
  isFetchingNextPage,
  hasNextPage,
}: InfiniteScrollSentinelProps) {
  const { ref, inView } = useInView({
    rootMargin: '0px 0px 200px 0px',
    threshold: 0,
    skip: !hasNextPage,
  })

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      onIntersect()
    }
  }, [inView, hasNextPage, isFetchingNextPage, onIntersect])

  return (
    // role="status" lets screen readers announce "Loading more activity"
    <div
      ref={ref}
      role="status"
      className="flex items-center justify-center py-6"
    >
      {isFetchingNextPage && (
        <div className="flex gap-2">
          {DOT_COLORS.map((color, i) => (
            <span
              key={color}
              className={cn(
                'size-3 rounded-full border-2 border-ink motion-safe:animate-bounce',
                color,
              )}
              style={{ animationDelay: `${i * 120}ms` }}
            />
          ))}
          <span className="sr-only">Loading more activity</span>
        </div>
      )}
    </div>
  )
}

/** "3 unread" (or "All read") sticker in the page header */
function UnreadSticker({ count }: { count: number }) {
  if (count === 0) {
    return (
      <Sticker tilt="right" className="animate-pop-in px-3 py-1.5 text-xs">
        <HugeiconsIcon
          icon={CheckmarkCircle02Icon}
          size={16}
          strokeWidth={2.5}
          aria-hidden="true"
        />
        All read
      </Sticker>
    )
  }

  return (
    <Sticker
      tone="yellow"
      tilt="right"
      className="gap-2 py-1 ps-1 pe-3 text-xs"
    >
      {/* The number in a black circle, like a price tag */}
      <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-ink px-1.5 text-base font-black text-white">
        {count}
      </span>
      unread
    </Sticker>
  )
}

function EmptyActivity() {
  return (
    <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop sm:p-6">
      {/* Pale grape panel with a faint zigzag, matching the header */}
      <div className="relative overflow-hidden rounded-2xl bg-violet-50 px-6 py-12 text-center">
        <Pattern name="wiggle" scale={1.25} className="text-ink/[0.06]" />
        <div className="relative flex flex-col items-center gap-3">
          <span className="mb-1 grid size-14 -rotate-6 place-items-center rounded-2xl border-2 border-ink bg-violet-300 text-ink shadow-pop-sm">
            <HugeiconsIcon
              icon={FlashIcon}
              size={26}
              strokeWidth={2}
              aria-hidden="true"
            />
          </span>
          <h2 className="text-lg font-black text-ink">No activity yet</h2>
          <Button asChild variant="outline" className="mt-2 h-10">
            <Link to="/search">Find people</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

function RouteComponent() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useSuspenseInfiniteQuery(getActivityInfiniteQueryOptions())

  const inviteResponse = useInviteResponse()
  const markRead = useMarkNotificationsRead()

  const activities = data.pages.flatMap((page) => page.data)
  const unreadIds = activities.filter((n) => !n.isRead).map((n) => n.id)

  function handleMarkAllRead() {
    markRead.mutate(unreadIds, {
      onError: () => toast.error("Couldn't mark as read"),
    })
  }

  return (
    <>
      <PageHero
        palette="grape"
        pattern="zigzag"
        patternScale={1.25}
        title="Activity"
        description="Invites, follows and trip updates"
      >
        {/* The unread count, and the button that clears it (side by side on
            phones, stacked on the right from sm up) */}
        <SmoothHeight>
          <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
            <UnreadSticker count={unreadIds.length} />
            {unreadIds.length > 0 && (
              <Button
                variant="outline"
                className="h-10"
                onClick={handleMarkAllRead}
                disabled={markRead.isPending}
              >
                {/* Only the icon changes, so the button keeps its width */}
                {markRead.isPending ? (
                  <Spinner className="size-4.5" />
                ) : (
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    size={18}
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                )}
                Mark all as read
              </Button>
            )}
          </div>
        </SmoothHeight>
      </PageHero>

      {activities.length === 0 ? (
        <Arrival>
          <EmptyActivity />
        </Arrival>
      ) : (
        <Arrival>
          <AnimatedList role="list" className="flex flex-col gap-4">
            {activities.map((notification) => (
              // empty:hidden hides the <li> when a renderer returns nothing
              // (e.g. an invite whose trip is gone), so it leaves no gap
              <li key={notification.id} className="empty:hidden">
                {renderNotification({
                  notification,
                  onAccept: (id) =>
                    inviteResponse.mutate({
                      inviteId: id,
                      response: 'accepted',
                    }),
                  onReject: (id) =>
                    inviteResponse.mutate({
                      inviteId: id,
                      response: 'rejected',
                    }),
                  isPending: inviteResponse.isPending,
                })}
              </li>
            ))}
          </AnimatedList>

          <InfiniteScrollSentinel
            onIntersect={fetchNextPage}
            isFetchingNextPage={isFetchingNextPage}
            hasNextPage={hasNextPage}
          />
        </Arrival>
      )}
    </>
  )
}
