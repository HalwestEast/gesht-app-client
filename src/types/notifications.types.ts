// ---------------------------------------------------------------------------
// Shared primitive types
// ---------------------------------------------------------------------------

export type TripSummary = {
  id: number
  title: string
  destination: string | null
}

export type ActorSummary = {
  id: string
  name: string | null
  image: string | null
}

// ---------------------------------------------------------------------------
// Entity shapes — one per entityType value
// ---------------------------------------------------------------------------

export type TripEntity = TripSummary

export type TripInvitationEntity = {
  id: number
  status: 'pending' | 'accepted' | 'rejected'
  respondedAt: string | null
  trip: TripSummary
}

export type UserEntity = {
  id: string
  name: string | null
}

// ---------------------------------------------------------------------------
// Notification base (fields shared across all types)
// ---------------------------------------------------------------------------

type NotificationBase = {
  id: number
  recipientId: number
  actor: ActorSummary
  isRead: boolean
  createdAt: string
  entityId: number
}

// ---------------------------------------------------------------------------
// Discriminated union — one member per notification type
// ---------------------------------------------------------------------------

export type TripInviteNotification = NotificationBase & {
  type: 'trip_invite'
  entityType: 'trip_invitation'
  entity: TripInvitationEntity | null
}

export type UserFollowNotification = NotificationBase & {
  type: 'user_follow'
  entityType: 'user'
  entity: UserEntity | null
}

export type TripMemberRemovedNotification = NotificationBase & {
  type: 'trip_member_removed'
  entityType: 'trip'
  entity: TripEntity | null
}

export type TripMemberJoinedNotification = NotificationBase & {
  type: 'trip_member_joined'
  entityType: 'trip'
  entity: TripEntity | null
}

export type TripMemberLeftNotification = NotificationBase & {
  type: 'trip_member_left'
  entityType: 'trip'
  entity: TripEntity | null
}

/** Catch-all for unknown/future notification types */
export type UnknownNotification = NotificationBase & {
  type: string
  entityType: string | null
  entity: null
}

export type Notification =
  | TripInviteNotification
  | UserFollowNotification
  | TripMemberRemovedNotification
  | TripMemberJoinedNotification
  | UnknownNotification
  | TripMemberLeftNotification

// ---------------------------------------------------------------------------
// Renderer contract — used by the registry
// ---------------------------------------------------------------------------

export type NotificationRendererProps = {
  notification: Notification
  onAccept?: (entityId: number) => void
  onReject?: (entityId: number) => void
  isPending?: boolean
}

export type NotificationRenderer = (
  props: NotificationRendererProps,
) => React.ReactNode
