import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { HugeiconsIcon } from '@hugeicons/react'
import { FlashIcon } from '@hugeicons/core-free-icons'
import { getActivityQueryOptions } from '@/hooks/api/useActivity'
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
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(getActivityQueryOptions())
  },
})

function RouteComponent() {
  const { data: activities } = useSuspenseQuery(getActivityQueryOptions())
  const inviteResponse = useInviteResponse()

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
    </div>
  )
}
