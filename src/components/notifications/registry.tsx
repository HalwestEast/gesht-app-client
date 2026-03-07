// components/notifications/registry.tsx
import { FaRegCheckCircle, FaRegTimesCircle } from 'react-icons/fa'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import type {
  ActorSummary,
  NotificationRenderer,
  NotificationRendererProps,
  TripInviteNotification,
  TripMemberJoinedNotification,
  TripMemberLeftNotification,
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
import getInitials from '@/utils/getInitials'
import { cn } from '@/lib/utils'

function ActorAvatar({ actor }: { actor: ActorSummary }) {
  return (
    <Avatar className="size-8">
      <AvatarImage src={actor.image ?? undefined} alt={actor.name ?? ''} />
      <AvatarFallback>{getInitials(actor.name)}</AvatarFallback>
    </Avatar>
  )
}

// ---------------------------------------------------------------------------
// Shared wrapper — handles the unread highlight so renderers don't repeat it
// ---------------------------------------------------------------------------

function NotificationItem({
  isRead,
  actor,
  children,
}: {
  isRead: boolean
  actor: ActorSummary
  children: React.ReactNode
}) {
  return (
    <Item className={cn('items-start', !isRead ? 'bg-accent/50' : '')}>
      <ActorAvatar actor={actor} />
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
    <NotificationItem actor={actor} isRead={isRead}>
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
    <NotificationItem actor={actor} isRead={isRead}>
      <ItemTitle>
        <div>
          <span className="font-semibold">{actor.name || 'Someone'}</span>{' '}
          started following you
        </div>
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
    <NotificationItem actor={actor} isRead={isRead}>
      <ItemTitle>
        <span>
          <span className="font-semibold">{actor.name || 'Someone'}</span>{' '}
          removed you from{' '}
          <span className="font-semibold">{entity?.title ?? 'a trip'}</span>
        </span>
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
    <NotificationItem actor={actor} isRead={isRead}>
      <ItemTitle>
        <span>
          <span className="font-semibold">{actor.name || 'Someone'}</span>{' '}
          joined{' '}
          <span className="font-semibold">{entity?.title ?? 'your trip'}</span>
        </span>
      </ItemTitle>
      <ItemDescription>
        {new Date(createdAt).toLocaleDateString()}
      </ItemDescription>
    </NotificationItem>
  )
}

const TripMemberLeftRenderer: NotificationRenderer = ({ notification }) => {
  const { actor, entity, createdAt, isRead } =
    notification as TripMemberLeftNotification
  return (
    <NotificationItem actor={actor} isRead={isRead}>
      <ItemTitle>
        <span>
          <span className="font-semibold">{actor.name || 'Someone'}</span> left{' '}
          <span className="font-semibold">{entity?.title ?? 'your trip'}</span>
        </span>
      </ItemTitle>
      <ItemDescription>
        {new Date(createdAt).toLocaleDateString()}
      </ItemDescription>
    </NotificationItem>
  )
}

const FallbackRenderer: NotificationRenderer = ({ notification }) => (
  <NotificationItem actor={notification.actor} isRead={notification.isRead}>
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
  trip_member_left: TripMemberLeftRenderer,
}

export function renderNotification(
  props: NotificationRendererProps,
): React.ReactNode {
  const renderer =
    notificationRegistry[props.notification.type] ?? FallbackRenderer
  return renderer(props)
}
