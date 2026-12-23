import { useState } from 'react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import {
  AlignLeft,
  Calendar,
  CircleAlert,
  MapPin,
  Pencil,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { FollowingUser } from '@/hooks/api/useFollowing'
import type { TripResponse } from '@/hooks/api/useGetTrip'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Pattern } from '@/components/pop/Pattern'
import { useFollowing } from '@/hooks/api/useFollowing'
import { getPalette, pickPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { apiFetch } from '@/utils/apiClient'
import getInitials from '@/utils/getInitials'

/** This page's colour family: it matches the mango hero above the form. */
const MANGO = getPalette('mango')

export function TripForm() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [selectedFriendIds, setSelectedFriendIds] = useState<Set<string>>(
    new Set(),
  )

  const { data: following } = useFollowing()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const form = useForm({
    defaultValues: {
      title: '',
      description: '',
      destination: '',
      startDate: '',
      endDate: '',
    },
    onSubmit: async ({ value }) => {
      try {
        await apiFetch<TripResponse>('/api/trips', {
          method: 'POST',
          body: JSON.stringify({
            ...value,
            invitedMembers: Array.from(selectedFriendIds),
          }),
        })
        toast.success('Trip planned.', { position: 'bottom-center' })
        queryClient.invalidateQueries({ queryKey: ['trips'] })
        await navigate({ to: '/' })
      } catch {
        toast.error('Failed to create trip.', { position: 'bottom-center' })
      }
    },
    validators: {
      onSubmit: ({ value }) => {
        if (
          value.startDate &&
          value.endDate &&
          value.endDate < value.startDate
        ) {
          return 'End date cannot be before start date'
        }
        return undefined
      },
    },
  })

  const selectedFriends = Array.from(selectedFriendIds)
    .map(
      (id) => following?.find((f) => f.followingUser.id === id)?.followingUser,
    )
    .filter(Boolean)

  // The "x" on a friend's chip takes them off the list without opening the drawer
  const removeFriend = (id: string) => {
    setSelectedFriendIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }

  return (
    <>
      <FriendsListDrawer
        isOpen={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        selectedUsers={selectedFriendIds}
        setSelectedUsers={setSelectedFriendIds}
      />

      {/* The form is one big pop card, with a "ticket stub" at the bottom
          for the submit button */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
        className="overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-pop"
      >
        <div className="flex flex-col gap-6 p-5 sm:p-7">
          {/* Title */}
          <form.Field
            name="title"
            validators={{
              onChange: ({ value }) =>
                !value.trim() ? 'Trip name is required' : undefined,
            }}
          >
            {(field) => {
              const error = field.state.meta.errors[0]
              return (
                <div className="flex flex-col gap-2">
                  <FieldLabel htmlFor="title" icon={Pencil}>
                    What are you calling this trip?
                  </FieldLabel>
                  <Input
                    id="title"
                    dir="auto"
                    className="h-11"
                    aria-invalid={!!error}
                    aria-describedby={error ? 'title-error' : undefined}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                  {error && <FieldError id="title-error">{error}</FieldError>}
                </div>
              )
            }}
          </form.Field>

          {/* Destination */}
          <form.Field
            name="destination"
            validators={{
              onChange: ({ value }) =>
                !value.trim() ? 'Destination is required' : undefined,
            }}
          >
            {(field) => {
              const error = field.state.meta.errors[0]
              return (
                <div className="flex flex-col gap-2">
                  <FieldLabel htmlFor="destination" icon={MapPin}>
                    Where to?
                  </FieldLabel>
                  <Input
                    id="destination"
                    dir="auto"
                    className="h-11"
                    aria-invalid={!!error}
                    aria-describedby={error ? 'destination-error' : undefined}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                  {error && (
                    <FieldError id="destination-error">{error}</FieldError>
                  )}
                </div>
              )
            }}
          </form.Field>

          {/* Description */}
          <form.Field name="description">
            {(field) => (
              <div className="flex flex-col gap-2">
                <FieldLabel htmlFor="description" icon={AlignLeft}>
                  What's the vibe?
                </FieldLabel>
                <Textarea
                  id="description"
                  dir="auto"
                  placeholder="Activities, goals, anything goes..."
                  rows={3}
                  className="min-h-24 resize-none"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
              </div>
            )}
          </form.Field>

          {/* Dates: side by side from sm up. On phones they stack, because
              the labels would wrap onto two lines next to each other. */}
          <div className="flex flex-col gap-2">
            <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
              <form.Field name="startDate">
                {(field) => (
                  <div className="flex flex-col gap-2">
                    <FieldLabel htmlFor="startDate" icon={Calendar}>
                      Start Date
                    </FieldLabel>
                    <Input
                      id="startDate"
                      type="date"
                      className="h-11 cursor-pointer"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                  </div>
                )}
              </form.Field>

              <form.Field name="endDate">
                {(field) => (
                  <div className="flex flex-col gap-2">
                    <FieldLabel htmlFor="endDate" icon={Calendar}>
                      End Date (Returning)
                    </FieldLabel>
                    <Input
                      id="endDate"
                      type="date"
                      className="h-11 cursor-pointer"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                  </div>
                )}
              </form.Field>
            </div>

            {/* Date validation error */}
            <form.Subscribe selector={(s) => s.errors}>
              {(errors) =>
                errors.length > 0 ? <FieldError>{errors[0]}</FieldError> : null
              }
            </form.Subscribe>
          </div>

          {/* Invite friends: chosen friends show up as removable chips on a
              pale patterned panel; the button opens the friends drawer */}
          <div
            role="group"
            aria-labelledby="invite-label"
            className="flex flex-col gap-2"
          >
            <FieldLabel id="invite-label" icon={Users}>
              Who's coming along?
            </FieldLabel>
            <div
              className={cn(
                'relative overflow-hidden rounded-2xl border-2 border-ink p-3',
                MANGO.tint,
              )}
            >
              <Pattern name="plus" className="text-ink/[0.06]" />
              <div className="relative flex flex-wrap items-center gap-2">
                {selectedFriends.length === 0 ? (
                  <p className="flex items-center gap-2 ps-1 text-sm font-semibold text-ink/70">
                    <UserPlus
                      size={16}
                      strokeWidth={2.5}
                      className="shrink-0"
                    />
                    Add friends to your trip...
                  </p>
                ) : (
                  selectedFriends.map((friend) =>
                    friend ? (
                      <FriendChip
                        key={friend.id}
                        friend={friend}
                        onRemove={() => removeFriend(String(friend.id))}
                      />
                    ) : null,
                  )
                )}
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    'ms-auto h-10',
                    // Under the chips on phones, it gets its own full-width row
                    selectedFriends.length > 0 && 'w-full sm:w-auto',
                  )}
                  onClick={() => setIsDrawerOpen(true)}
                >
                  {selectedFriendIds.size === 0
                    ? 'Browse'
                    : `${selectedFriendIds.size} added · Edit`}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Ticket stub: a dashed "tear here" line, then the submit button */}
        <div
          aria-hidden="true"
          className="mx-5 border-t-2 border-dashed border-ink/20 sm:mx-7"
        />
        <div className="flex flex-col gap-3 p-5 sm:p-7">
          <form.Subscribe selector={(s) => s.isSubmitting}>
            {(isSubmitting) => (
              <Button
                type="submit"
                disabled={isSubmitting}
                size="lg"
                className="h-12 w-full rounded-2xl text-base"
              >
                {isSubmitting ? 'Creating your trip...' : "Let's go  →"}
              </Button>
            )}
          </form.Subscribe>
          <p className="text-center text-xs font-semibold text-ink/60">
            You can edit all details after creating
          </p>
        </div>
      </form>
    </>
  )
}

/** A bold field label, with its small icon on a mango "sticker" square. */
function FieldLabel({
  icon: Icon,
  htmlFor,
  id,
  children,
}: {
  icon: LucideIcon
  htmlFor?: string
  id?: string
  children: ReactNode
}) {
  return (
    <Label
      htmlFor={htmlFor}
      id={id}
      className="gap-2.5 font-extrabold text-ink"
    >
      <span
        className={cn(
          'grid size-7 shrink-0 place-items-center rounded-lg border-2 border-ink',
          MANGO.soft,
        )}
      >
        <Icon size={14} strokeWidth={2.5} />
      </span>
      {children}
    </Label>
  )
}

/** A validation message under a field (the icon means it isn't colour alone). */
function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p
      id={id}
      className="flex items-center gap-1.5 text-xs font-bold text-rose-700"
    >
      <CircleAlert size={14} strokeWidth={2.5} className="shrink-0" />
      {children}
    </p>
  )
}

/** A friend's photo, or their initials on a soft colour picked from their id. */
function FriendAvatar({
  user,
  size,
}: {
  user: FollowingUser
  size: 'sm' | 'lg'
}) {
  return (
    // Hidden from screen readers: the friend's name is always written next to it
    <Avatar
      aria-hidden="true"
      className={cn(
        'border-2 border-ink',
        size === 'sm' ? 'size-7' : 'size-10',
      )}
    >
      <AvatarImage src={user.image} alt="" />
      <AvatarFallback
        className={cn(
          'font-bold text-ink',
          size === 'sm' ? 'text-[10px]' : 'text-xs',
          pickPalette(user.id).soft,
        )}
      >
        {getInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  )
}

/** A chosen friend as a white sticker with an "x" to take them off the list. */
function FriendChip({
  friend,
  onRemove,
}: {
  friend: FollowingUser
  onRemove: () => void
}) {
  return (
    <span className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border-2 border-ink bg-white py-1 ps-1 pe-1.5 shadow-pop-sm">
      <FriendAvatar user={friend} size="sm" />
      <span dir="auto" className="truncate text-sm font-bold text-ink">
        {friend.name}
      </span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${friend.name}`}
        className={cn(
          'relative grid size-6 shrink-0 place-items-center rounded-full text-ink/70 outline-none hover:bg-ink/10 hover:text-ink',
          'focus-visible:ring-4 focus-visible:ring-sky-300/70',
          // Invisible bigger hit area, so the small button is easy to tap
          'after:absolute after:-inset-2',
        )}
      >
        <X size={14} strokeWidth={3} />
      </button>
    </span>
  )
}

/** Friends drawer  */
interface FriendsListDrawerProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  selectedUsers: Set<string>
  setSelectedUsers: React.Dispatch<React.SetStateAction<Set<string>>>
}

function FriendsListDrawer({
  isOpen,
  onOpenChange,
  selectedUsers,
  setSelectedUsers,
}: FriendsListDrawerProps) {
  const { data: following, isLoading, error } = useFollowing()

  // Local draft selection — only committed on Confirm
  const [draft, setDraft] = useState<Set<string>>(new Set(selectedUsers))

  // Sync draft when drawer opens
  const handleOpenChange = (open: boolean) => {
    if (open) setDraft(new Set(selectedUsers))
    onOpenChange(open)
  }

  const handleToggle = (userId: string) => {
    setDraft((prev) => {
      const next = new Set(prev)
      next.has(userId) ? next.delete(userId) : next.add(userId)
      return next
    })
  }

  const handleConfirm = () => {
    setSelectedUsers(new Set(draft))
    onOpenChange(false)
  }

  return (
    <Drawer open={isOpen} onOpenChange={handleOpenChange}>
      {/* A paper sheet with white friend cards on it. From md up it stops
          stretching across the whole window and becomes a centred card. */}
      <DrawerContent className="bg-paper md:mx-auto md:max-w-lg md:border-x-2">
        <DrawerHeader className="px-5 pt-3 pb-4">
          <DrawerTitle className="flex items-center gap-2.5 text-xl font-black tracking-tight text-ink">
            <span
              className={cn(
                'grid size-8 shrink-0 place-items-center rounded-lg border-2 border-ink',
                MANGO.soft,
              )}
            >
              <Users size={16} strokeWidth={2.5} />
            </span>
            Invite friends
          </DrawerTitle>
          <DrawerDescription className="text-start text-sm font-medium text-ink/70">
            Select everyone joining — confirm when you're done
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex min-h-40 flex-1 flex-col gap-2.5 overflow-y-auto px-5 pt-2 pb-5">
          {isLoading && (
            <p className="py-8 text-center text-sm font-bold text-ink/60">
              Loading...
            </p>
          )}
          {error && (
            <p className="py-8 text-center text-sm font-bold text-rose-700">
              Error loading friends
            </p>
          )}
          {following?.length === 0 && (
            <div
              className={cn(
                'relative overflow-hidden rounded-2xl border-2 border-ink p-5 text-center',
                MANGO.tint,
              )}
            >
              <Pattern name="plus" className="text-ink/[0.06]" />
              <div className="relative flex flex-col items-center gap-1">
                <p className="font-black text-ink">No friends here yet</p>
                <p className="text-sm text-ink/70">
                  Follow people to invite them on your trips.
                </p>
                <Button asChild variant="outline" className="mt-3 h-10">
                  <Link to="/search">Find people</Link>
                </Button>
              </div>
            </div>
          )}
          {following?.map((follow) => {
            const user = follow.followingUser
            const checked = draft.has(String(user.id))
            return (
              // A <label>, so a click anywhere on the row toggles the
              // checkbox once, and screen readers read the name with it
              <label
                key={follow.id}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-ink p-3 shadow-pop-sm',
                  'transition-[translate,box-shadow,background-color] hover:shadow-pop motion-safe:hover:-translate-y-0.5',
                  checked ? 'bg-yellow-200' : 'bg-white hover:bg-yellow-50',
                )}
              >
                <FriendAvatar user={user} size="lg" />
                <span className="min-w-0 flex-1">
                  {/* w-fit keeps a right-to-left name next to its avatar
                      instead of pushing it to the far edge of the row */}
                  <span
                    dir="auto"
                    className="block w-fit max-w-full truncate text-sm font-bold text-ink"
                  >
                    {user.name}
                  </span>
                  {user.username && (
                    <span className="block truncate text-xs font-semibold text-ink/60">
                      @{user.username}
                    </span>
                  )}
                </span>
                <Checkbox
                  className="size-6"
                  checked={checked}
                  onCheckedChange={() => handleToggle(String(user.id))}
                />
              </label>
            )
          })}
        </div>

        <DrawerFooter className="mb-safe border-t-2 border-dashed border-ink/20">
          <Button
            size="lg"
            className="w-full rounded-xl"
            onClick={handleConfirm}
          >
            Confirm
            {draft.size > 0
              ? ` (${draft.size} friend${draft.size > 1 ? 's' : ''})`
              : ''}
          </Button>
          <DrawerClose asChild>
            <Button variant="outline" size="lg" className="w-full rounded-xl">
              Cancel
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
