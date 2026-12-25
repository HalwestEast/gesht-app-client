// components/notifications/registry.tsx
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  LuArrowRight,
  LuBell,
  LuCheck,
  LuCircleCheck,
  LuCircleX,
  LuPlaneLanding,
  LuPlaneTakeoff,
  LuTicket,
  LuUserPlus,
  LuUserX,
  LuX,
} from 'react-icons/lu'
import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import type {
  ActorSummary,
  Notification,
  NotificationRenderer,
  NotificationRendererProps,
  TripInviteNotification,
  TripMemberJoinedNotification,
  TripMemberLeftNotification,
  TripMemberRemovedNotification,
  UserFollowNotification,
} from '@/types/notifications.types'
import { SmoothHeight } from '@/components/motion/SmoothHeight'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Sticker } from '@/components/pop/Sticker'
import { pickPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import getInitials from '@/utils/getInitials'

// ---------------------------------------------------------------------------
// Small building blocks shared by every notification row
// ---------------------------------------------------------------------------

/** The icon and colour of the round badge that shows what kind of row it is */
const TYPE_BADGES: Record<string, { icon: IconType; color: string }> = {
  user_follow: { icon: LuUserPlus, color: 'bg-sky-300' },
  trip_invite: { icon: LuTicket, color: 'bg-yellow-300' },
  trip_member_joined: { icon: LuPlaneLanding, color: 'bg-lime-300' },
  trip_member_left: { icon: LuPlaneTakeoff, color: 'bg-pink-300' },
  trip_member_removed: { icon: LuUserX, color: 'bg-rose-300' },
}

/** For notification types this file doesn't know about yet */
const FALLBACK_BADGE = { icon: LuBell, color: 'bg-white' }

function TypeBadge({ type }: { type: string }) {
  const { icon: Icon, color } = TYPE_BADGES[type] ?? FALLBACK_BADGE

  return (
    // `relative z-10` keeps the badge on top of the avatar tucked under it
    <span
      className={cn(
        'relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink text-ink',
        color,
      )}
    >
      <Icon aria-hidden="true" className="size-[18px]" strokeWidth={2.5} />
    </span>
  )
}

function ActorAvatar({ actor }: { actor: ActorSummary }) {
  return (
    // -ms-2 tucks the avatar under the type badge, like stacked stickers
    <Avatar className="-ms-2 size-10 border-2 border-ink">
      <AvatarImage src={actor.image ?? undefined} alt={actor.name ?? ''} />
      {/* No photo: initials on a colour picked from the user id, so the same
          person always gets the same colour across the app */}
      <AvatarFallback
        className={cn('text-xs font-bold text-ink', pickPalette(actor.id).soft)}
      >
        {getInitials(actor.name)}
      </AvatarFallback>
    </Avatar>
  )
}

/** The sentence that says what happened */
function Message({ children }: { children: ReactNode }) {
  return (
    // wrap-break-word: very long names or titles wrap instead of
    // pushing the card wider than a phone screen
    <p className="text-sm leading-snug wrap-break-word text-ink/80">
      {children}
    </p>
  )
}

/**
 * A name or trip title inside the sentence. dir="auto" lets Arabic or
 * Kurdish text read right-to-left without scrambling the English around it.
 */
function Highlight({ children }: { children: ReactNode }) {
  return (
    <span dir="auto" className="font-extrabold text-ink">
      {children}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Shared wrapper: the row card, unread highlight and time, so renderers
// don't repeat them
// ---------------------------------------------------------------------------

function NotificationItem({
  notification,
  children,
  footer,
}: {
  notification: Notification
  /** What happened (a <Message>, plus any extra details) */
  children: ReactNode
  /** Shown under the time, e.g. the invite buttons */
  footer?: ReactNode
}) {
  const { type, actor, isRead, createdAt } = notification
  // It was new when it came on screen, so its sticker can leave once it's read
  const [wasNew] = useState(!isRead)

  return (
    <div
      className={cn(
        'relative flex items-start gap-3 rounded-2xl border-2 border-ink p-3 shadow-pop-sm sm:gap-4 sm:p-4',
        // Unread rows get a pale violet tint (from the page's grape colours)
        isRead ? 'bg-white' : 'bg-violet-50',
        // Rows that open something (see CardLink) grow their shadow on hover
        'transition duration-300 has-[[data-card-link]:hover]:shadow-pop',
      )}
    >
      {wasNew && (
        // Stuck over the top edge of the card, like a real sticker (high enough
        // to stay clear of a long first line)
        <Sticker
          tone="violet"
          tilt="right"
          className={cn(
            'absolute -top-3.5 end-4 transition-[scale,opacity,visibility] duration-300',
            isRead && 'invisible opacity-0 motion-safe:scale-50',
          )}
        >
          New
        </Sticker>
      )}

      {/* `isolate` keeps the badge's z-10 inside this little stack */}
      <div className="isolate flex shrink-0">
        <TypeBadge type={type} />
        <ActorAvatar actor={actor} />
      </div>

      <div className="min-w-0 flex-1">
        {children}
        <time
          dateTime={createdAt}
          className="mt-1 block text-xs font-semibold text-ink/60"
        >
          {new Date(createdAt).toLocaleDateString()}
        </time>
        {footer}
      </div>
    </div>
  )
}

/**
 * A "View trip" button whose click area also covers the whole row (its
 * ::after layer stretches over the card), so clicking anywhere opens the trip.
 * The button doesn't lift on hover like other buttons: a moving link would
 * make that stretched layer jump and flicker.
 */
function ViewTripLink({ tripId }: { tripId: number }) {
  return (
    <Button
      asChild
      variant="outline"
      className="h-10 after:absolute after:inset-0 after:rounded-2xl motion-safe:hover:translate-y-0 motion-safe:active:translate-y-0"
    >
      <Link to="/trips/$id" params={{ id: String(tripId) }} data-card-link>
        View trip
        <LuArrowRight
          aria-hidden="true"
          strokeWidth={2.5}
          className="motion-safe:group-hover/button:translate-x-0.5"
        />
      </Link>
    </Button>
  )
}

// ---------------------------------------------------------------------------
// Per-type renderers — cast is safe because the registry keys guard the type
// ---------------------------------------------------------------------------

/** Under an invite: the buttons to answer it, or what you answered */
function InviteAnswer({
  status,
  tripId,
  onAccept,
  onReject,
  isPending,
}: {
  status: 'pending' | 'accepted' | 'rejected'
  tripId: number
  onAccept: () => void
  onReject: () => void
  isPending?: boolean
}) {
  // The answer you give now pops in. One from before is simply there.
  const [firstStatus] = useState(status)
  const popIn = status !== firstStatus && 'animate-pop-in'

  return (
    <SmoothHeight>
      <div className="pt-3">
        {status === 'pending' && (
          // Buttons share the row on phones (bigger tap targets)
          <div className="flex flex-wrap gap-2">
            <Button
              className="h-10 flex-1 sm:flex-none"
              onClick={onAccept}
              disabled={isPending}
            >
              <LuCheck aria-hidden="true" strokeWidth={3} />
              Accept
            </Button>
            <Button
              variant="outline"
              className="h-10 flex-1 sm:flex-none"
              onClick={onReject}
              disabled={isPending}
            >
              <LuX aria-hidden="true" strokeWidth={3} />
              Decline
            </Button>
          </div>
        )}

        {status === 'accepted' && (
          // You're on this trip now: show the way to it
          <div
            className={cn(
              'flex flex-wrap items-center gap-3',
              popIn && 'animate-in duration-300 fade-in',
            )}
          >
            <Sticker tone="lime" className={cn(popIn)}>
              <LuCircleCheck
                aria-hidden="true"
                className="size-3.5"
                strokeWidth={2.5}
              />
              Accepted
            </Sticker>
            <ViewTripLink tripId={tripId} />
          </div>
        )}

        {status === 'rejected' && (
          <Sticker className={cn(popIn)}>
            <LuCircleX
              aria-hidden="true"
              className="size-3.5"
              strokeWidth={2.5}
            />
            Declined
          </Sticker>
        )}
      </div>
    </SmoothHeight>
  )
}

const TripInviteRenderer: NotificationRenderer = ({
  notification,
  onAccept,
  onReject,
  isPending,
}) => {
  const { actor, entity, entityId } = notification as TripInviteNotification
  if (!entity) return null

  return (
    <NotificationItem
      notification={notification}
      footer={
        <InviteAnswer
          status={entity.status ?? 'pending'}
          tripId={entity.trip.id}
          onAccept={() => onAccept?.(entityId)}
          onReject={() => onReject?.(entityId)}
          isPending={isPending}
        />
      }
    >
      <Message>
        <Highlight>{actor.name || 'Someone'}</Highlight> invited you to{' '}
        <Highlight>{entity.trip.title}</Highlight>
      </Message>

      {entity.trip.destination && (
        <p className="mt-1 text-sm wrap-break-word text-ink/70">
          <span dir="auto" className="font-semibold">
            {entity.trip.destination}
          </span>
        </p>
      )}
    </NotificationItem>
  )
}

const UserFollowRenderer: NotificationRenderer = ({ notification }) => {
  const { actor } = notification as UserFollowNotification
  return (
    <NotificationItem notification={notification}>
      <Message>
        <Highlight>{actor.name || 'Someone'}</Highlight> started following you
      </Message>
    </NotificationItem>
  )
}

const TripMemberRemovedRenderer: NotificationRenderer = ({ notification }) => {
  const { actor, entity } = notification as TripMemberRemovedNotification
  return (
    <NotificationItem notification={notification}>
      <Message>
        <Highlight>{actor.name || 'Someone'}</Highlight> removed you from{' '}
        <Highlight>{entity?.title ?? 'a trip'}</Highlight>
      </Message>
    </NotificationItem>
  )
}

const TripMemberJoinedRenderer: NotificationRenderer = ({ notification }) => {
  const { actor, entity } = notification as TripMemberJoinedNotification
  return (
    <NotificationItem notification={notification}>
      <Message>
        <Highlight>{actor.name || 'Someone'}</Highlight> joined{' '}
        <Highlight>{entity?.title ?? 'your trip'}</Highlight>
      </Message>
    </NotificationItem>
  )
}

const TripMemberLeftRenderer: NotificationRenderer = ({ notification }) => {
  const { actor, entity } = notification as TripMemberLeftNotification
  return (
    <NotificationItem notification={notification}>
      <Message>
        <Highlight>{actor.name || 'Someone'}</Highlight> left{' '}
        <Highlight>{entity?.title ?? 'your trip'}</Highlight>
      </Message>
    </NotificationItem>
  )
}

const FallbackRenderer: NotificationRenderer = ({ notification }) => (
  <NotificationItem notification={notification}>
    <Message>
      <Highlight>New notification</Highlight>
    </Message>
  </NotificationItem>
)

// ---------------------------------------------------------------------------
// Registry — the only place you touch when adding a new notification type
// (and TYPE_BADGES above, for its icon and colour)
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
): ReactNode {
  const renderer =
    notificationRegistry[props.notification.type] ?? FallbackRenderer
  return renderer(props)
}
