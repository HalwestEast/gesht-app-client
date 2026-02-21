import { useState } from 'react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Checkbox } from './ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { apiFetch } from '@/utils/apiClient'
import { useFollowing } from '@/hooks/api/useFollowing'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import type { TripResponse } from '@/hooks/api/useGetTrip'
import {
  FiUsers,
  FiMapPin,
  FiCalendar,
  FiFileText,
  FiTag,
  FiX,
} from 'react-icons/fi'

// ── Field wrapper ────────────────────────────────────────────────────────────

interface FieldProps {
  icon: React.ReactNode
  label: string
  error?: string
  children: React.ReactNode
}

function Field({ icon, label, error, children }: FieldProps) {
  return (
    <div className="group relative border border-dashed border-zinc-300 rounded-lg p-4 transition-colors focus-within:border-zinc-600 focus-within:bg-zinc-50/50">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-zinc-500 text-xs">{icon}</span>
        <label className="text-xs font-semibold text-zinc-500 group-focus-within:text-zinc-700 transition-colors">
          {label}
        </label>
      </div>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  )
}

// ── Base input styles ────────────────────────────────────────────────────────

const inputCls =
  'w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-0'

// ── Main form ────────────────────────────────────────────────────────────────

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

        toast.success('Trip planned.', { position: 'top-center' })
        queryClient.invalidateQueries({ queryKey: ['trips'] })
        await navigate({ to: '/' })
      } catch {
        toast.error('Failed to create trip.')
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

  return (
    <>
      <FriendsListDrawer
        isOpen={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        selectedUsers={selectedFriendIds}
        setSelectedUsers={setSelectedFriendIds}
      />

      <div className="min-h-screen bg-background flex items-start justify-center px-4 py-16">
        <div className="w-full max-w-lg">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              Plan your trip
            </h1>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
            className="flex flex-col gap-3"
          >
            {/* Title */}
            <form.Field
              name="title"
              validators={{
                onChange: ({ value }) =>
                  !value.trim() ? 'Trip name is required' : undefined,
              }}
            >
              {(field) => (
                <Field
                  icon={<FiTag size={12} />}
                  label="Trip name"
                  error={field.state.meta.errors[0]}
                >
                  <input
                    className={inputCls}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </Field>
              )}
            </form.Field>

            {/* Destination */}
            <form.Field
              name="destination"
              validators={{
                onChange: ({ value }) =>
                  !value.trim() ? 'Destination is required' : undefined,
              }}
            >
              {(field) => (
                <Field
                  icon={<FiMapPin size={12} />}
                  label="Destination"
                  error={field.state.meta.errors[0]}
                >
                  <input
                    className={inputCls}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </Field>
              )}
            </form.Field>

            {/* Description */}
            <form.Field name="description">
              {(field) => (
                <Field icon={<FiFileText size={12} />} label="Description">
                  <textarea
                    className={`${inputCls} resize-none`}
                    placeholder="What's the plan? Activities, vibes, anything goes..."
                    rows={3}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </Field>
              )}
            </form.Field>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <form.Field name="startDate">
                {(field) => (
                  <Field icon={<FiCalendar size={12} />} label="Start date">
                    <input
                      type="date"
                      className={`${inputCls} cursor-pointer`}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Field name="endDate">
                {(field) => (
                  <Field icon={<FiCalendar size={12} />} label="End date">
                    <input
                      type="date"
                      className={`${inputCls} cursor-pointer`}
                      value={field.state.value}
                      min={form.getFieldValue('startDate')}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                  </Field>
                )}
              </form.Field>
            </div>

            {/* Date validation error */}
            <form.Subscribe selector={(s) => s.errors}>
              {(errors) =>
                errors.length > 0 ? (
                  <p className="text-xs text-destructive">{errors[0]}</p>
                ) : null
              }
            </form.Subscribe>

            {/* Invite friends */}
            <div className="border border-dashed border-border rounded-lg p-4 transition-colors hover:border-foreground/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FiUsers size={12} className="text-muted-foreground" />
                  <span className="text-xs font-semibold text-muted-foreground">
                    Invite friends
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  className="text-xs font-medium text-foreground underline underline-offset-2 hover:opacity-60 transition-opacity"
                >
                  {selectedFriendIds.size === 0 ? 'Add' : 'Edit'}
                </button>
              </div>

              {selectedFriends.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedFriends.map((friend) =>
                    friend ? (
                      <div
                        key={friend.id}
                        className="flex items-center gap-1.5 bg-muted border border-border rounded-full px-2.5 py-1 text-xs text-foreground"
                      >
                        <Avatar className="w-4 h-4">
                          <AvatarImage alt={friend.name} />
                          <AvatarFallback className="text-[8px]">
                            {friend.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span>{friend.name}</span>
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-foreground transition-colors ml-0.5"
                          onClick={() =>
                            setSelectedFriendIds((prev) => {
                              const next = new Set(prev)
                              next.delete(friend.id)
                              return next
                            })
                          }
                        >
                          <FiX size={10} />
                        </button>
                      </div>
                    ) : null,
                  )}
                </div>
              )}
            </div>

            {/* Submit */}
            <form.Subscribe selector={(s) => s.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2"
                  size="lg"
                >
                  {isSubmitting ? 'Creating...' : 'Create trip'}
                </Button>
              )}
            </form.Subscribe>
          </form>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            You can edit details after creating
          </p>
        </div>
      </div>
    </>
  )
}

// ── Friends drawer ───────────────────────────────────────────────────────────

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

  const handleToggle = (userId: string) => {
    setSelectedUsers((prev) => {
      const next = new Set(prev)
      next.has(userId) ? next.delete(userId) : next.add(userId)
      return next
    })
  }

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="border-b border-dashed border-border pb-4">
          <DrawerTitle>Invite friends</DrawerTitle>
          <DrawerDescription>Select who's joining the trip</DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-4 min-h-[50vh] py-2">
          {isLoading && (
            <p className="text-center text-sm text-muted-foreground py-8">
              Loading...
            </p>
          )}
          {error && (
            <p className="text-center text-sm text-destructive py-8">
              Error loading friends
            </p>
          )}
          {following?.map((follow) => {
            const user = follow.followingUser
            const checked = selectedUsers.has(user.id)
            return (
              <div
                key={follow.id}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-colors ${checked ? 'bg-muted' : 'hover:bg-muted/50'}`}
                onClick={() => handleToggle(user.id)}
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => handleToggle(user.id)}
                />
                <Avatar className="w-8 h-8">
                  <AvatarImage alt={user.name} />
                  <AvatarFallback className="text-xs">
                    {user.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-foreground flex-1">
                  {user.name}
                </span>
                {checked && (
                  <span className="text-xs text-muted-foreground">Added</span>
                )}
              </div>
            )
          })}
        </div>

        <DrawerFooter className="border-t border-border pt-4">
          <DrawerClose asChild>
            <Button className="w-full" disabled={selectedUsers.size === 0}>
              Confirm{selectedUsers.size > 0 ? ` (${selectedUsers.size})` : ''}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
