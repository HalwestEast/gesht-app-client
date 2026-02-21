// components/notifications/registry.tsx
import { FaRegCheckCircle, FaRegTimesCircle } from 'react-icons/fa'
import type {
  NotificationRenderer,
  NotificationRendererProps,
  TripInviteNotification,
  TripMemberJoinedNotification,
  TripMemberRemovedNotification,
  UserFollowNotification,
} from '@/types/notifications.types'
import { Button } from '@/components/ui/button'
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '@/components/ui/item'

// ---------------------------------------------------------------------------
// Shared wrapper — handles the unread highlight so renderers don't repeat it
// ---------------------------------------------------------------------------

function NotificationItem({
  isRead,
  children,
}: {
  isRead: boolean
  children: React.ReactNode
}) {
  return (
    <Item className={!isRead ? 'bg-accent/50' : ''}>
      <ItemContent>{children}</ItemContent>
    </Item>
  )
}

// ---------------------------------------------------------------------------
// Per-type renderers — cast is safe because the registry keys guard the type
// ---------------------------------------------------------------------------

const TripInviteRenderer: NotificationRenderer = ({
  notification,
  onAccept,
  onReject,
  isPending,
}) => {
  const { actor, entity, entityId, isRead } =
    notification as TripInviteNotification
  if (!entity) return null

  const status = entity.status ?? 'pending'

  return (
    <NotificationItem isRead={isRead}>
      <ItemTitle>
        {actor.name || 'Someone'} invited you to{' '}
        <span className="font-semibold">{entity.trip.title}</span>
      </ItemTitle>

      {entity.trip.destination && (
        <ItemDescription>
          Destination: {entity.trip.destination}
        </ItemDescription>
      )}

      {status === 'pending' && (
        <div className="flex gap-2 mt-2">
          <Button
            size="sm"
            onClick={() => onAccept?.(entityId)}
            disabled={isPending}
          >
            Accept
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onReject?.(entityId)}
            disabled={isPending}
          >
            Decline
          </Button>
        </div>
      )}

      {status === 'accepted' && (
        <p className="text-sm text-green-600 font-semibold mt-2 flex gap-1 items-center">
          <FaRegCheckCircle /> Invite Accepted
        </p>
      )}

      {status === 'rejected' && (
        <p className="text-sm text-red-600 font-semibold mt-2 flex gap-1 items-center">
          <FaRegTimesCircle /> Invite Declined
        </p>
      )}
    </NotificationItem>
  )
}

const UserFollowRenderer: NotificationRenderer = ({ notification }) => {
  const { actor, createdAt, isRead } = notification as UserFollowNotification
  return (
    <NotificationItem isRead={isRead}>
      <ItemTitle>
        <span className="font-semibold">{actor.name || 'Someone'}</span> started
        following you
      </ItemTitle>
      <ItemDescription>
        {new Date(createdAt).toLocaleDateString()}
      </ItemDescription>
    </NotificationItem>
  )
}

const TripMemberRemovedRenderer: NotificationRenderer = ({ notification }) => {
  const { actor, entity, createdAt, isRead } =
    notification as TripMemberRemovedNotification
  return (
    <NotificationItem isRead={isRead}>
      <ItemTitle>
        <span className="font-semibold">{actor.name || 'Someone'}</span> removed
        you from{' '}
        <span className="font-semibold">{entity?.title ?? 'a trip'}</span>
      </ItemTitle>
      <ItemDescription>
        {new Date(createdAt).toLocaleDateString()}
      </ItemDescription>
    </NotificationItem>
  )
}

const TripMemberJoinedRenderer: NotificationRenderer = ({ notification }) => {
  const { actor, entity, createdAt, isRead } =
    notification as TripMemberJoinedNotification
  return (
    <NotificationItem isRead={isRead}>
      <ItemTitle>
        <span className="font-semibold">{actor.name || 'Someone'}</span> joined{' '}
        <span className="font-semibold">{entity?.title ?? 'your trip'}</span>
      </ItemTitle>
      <ItemDescription>
        {new Date(createdAt).toLocaleDateString()}
      </ItemDescription>
    </NotificationItem>
  )
}

const FallbackRenderer: NotificationRenderer = ({ notification }) => (
  <NotificationItem isRead={notification.isRead}>
    <ItemTitle>New notification</ItemTitle>
  </NotificationItem>
)

// ---------------------------------------------------------------------------
// Registry — the only place you touch when adding a new notification type
// ---------------------------------------------------------------------------

export const notificationRegistry: Record<string, NotificationRenderer> = {
  trip_invite: TripInviteRenderer,
  user_follow: UserFollowRenderer,
  trip_member_removed: TripMemberRemovedRenderer,
  trip_member_joined: TripMemberJoinedRenderer,
}

export function renderNotification(
  props: NotificationRendererProps,
): React.ReactNode {
  const renderer =
    notificationRegistry[props.notification.type] ?? FallbackRenderer
  return renderer(props)
}
