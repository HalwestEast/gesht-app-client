import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseInfiniteQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useInView } from 'react-intersection-observer'
import { HugeiconsIcon } from '@hugeicons/react'
import { FlashIcon } from '@hugeicons/core-free-icons'
import { getActivityInfiniteQueryOptions } from '@/hooks/api/useActivity'
import { useInviteResponse } from '@/hooks/api/useInviteResponse'
import { renderNotification } from '@/components/notifications/registry'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export const Route = createFileRoute('/(app)/activity')({
  component: RouteComponent,
})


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
    <div ref={ref} className="flex items-center justify-center py-6">
      {isFetchingNextPage && (
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-1.5 rounded-full bg-muted-foreground/40 animate-bounce"
              style={{ animationDelay: `${i * 120}ms` }}
            />
          ))}
        </div>
      )}
    </div>
  )
}


function RouteComponent() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useSuspenseInfiniteQuery(getActivityInfiniteQueryOptions())

  const inviteResponse = useInviteResponse()

  const activities = data.pages.flatMap((page) => page.data)

  if (activities.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HugeiconsIcon icon={FlashIcon} />
          </EmptyMedia>
          <EmptyTitle>No Activities</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-3 w-full max-w-2xl mx-auto mt-4">
      {activities.map((notification) =>
        renderNotification({
          notification,
          onAccept: (id) =>
            inviteResponse.mutate({ inviteId: id, response: 'accepted' }),
          onReject: (id) =>
            inviteResponse.mutate({ inviteId: id, response: 'rejected' }),
          isPending: inviteResponse.isPending,
        }),
      )}

      <InfiniteScrollSentinel
        onIntersect={fetchNextPage}
        isFetchingNextPage={isFetchingNextPage}
        hasNextPage={hasNextPage}
      />
    </div>
  )
}
