import { Link, createFileRoute } from '@tanstack/react-router'
import { useSuspenseInfiniteQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useInView } from 'react-intersection-observer'
import { HugeiconsIcon } from '@hugeicons/react'
import { CheckmarkCircle02Icon, FlashIcon } from '@hugeicons/core-free-icons'
import { getActivityInfiniteQueryOptions } from '@/hooks/api/useActivity'
import { useInviteResponse } from '@/hooks/api/useInviteResponse'
import { renderNotification } from '@/components/notifications/registry'
import { PageHero } from '@/components/pop/PageHero'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/(app)/activity')({
  component: RouteComponent,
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

/** "3 unread" (or "All caught up") sticker in the page header */
function UnreadSticker({ count }: { count: number }) {
  if (count === 0) {
    return (
      <Sticker tilt="right" className="px-3 py-1.5 text-xs">
        <HugeiconsIcon
          icon={CheckmarkCircle02Icon}
          size={16}
          strokeWidth={2.5}
          aria-hidden="true"
        />
        All caught up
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
        <Pattern name="zigzag" className="text-ink/[0.06]" />
        <div className="relative flex flex-col items-center gap-3">
          <span className="mb-1 grid size-14 -rotate-6 place-items-center rounded-2xl border-2 border-ink bg-violet-300 text-ink shadow-pop-sm">
            <HugeiconsIcon
              icon={FlashIcon}
              size={26}
              strokeWidth={2}
              aria-hidden="true"
            />
          </span>
          <h2 className="text-lg font-black tracking-tight text-ink">
            No Activities
          </h2>
          <p className="max-w-xs text-sm text-ink/70">
            When someone follows you or invites you on a trip, it shows up here.
          </p>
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

  const activities = data.pages.flatMap((page) => page.data)
  const unreadCount = activities.filter((n) => !n.isRead).length

  return (
    <>
      <PageHero
        palette="grape"
        pattern="zigzag"
        eyebrow="Activity"
        title="What's new"
        description="Invites, follows and trip updates"
      >
        <UnreadSticker count={unreadCount} />
      </PageHero>

      {activities.length === 0 ? (
        <EmptyActivity />
      ) : (
        <div>
          <ul role="list" className="flex flex-col gap-4">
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
          </ul>

          <InfiniteScrollSentinel
            onIntersect={fetchNextPage}
            isFetchingNextPage={isFetchingNextPage}
            hasNextPage={hasNextPage}
          />
        </div>
      )}
    </>
  )
}
