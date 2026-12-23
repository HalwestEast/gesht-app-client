import { useState } from 'react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Checkbox } from './ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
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
import { Calendar, AlignLeft, Pencil, Users, MapPin, Check } from 'lucide-react'
import { HugeiconsIcon } from '@hugeicons/react'
import { MapsGlobal01Icon } from '@hugeicons/core-free-icons'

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

  return (
    <>
      <FriendsListDrawer
        isOpen={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        selectedUsers={selectedFriendIds}
        setSelectedUsers={setSelectedFriendIds}
      />

      <div className="bg-background flex items-start justify-center py-2 sm:px-4 md:py-16">
        <div className="w-full max-w-lg">
          {/* Header */}
          <div className="mb-8 flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10">
              <HugeiconsIcon icon={MapsGlobal01Icon} />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                Plan your trip
              </h1>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
            className="flex flex-col gap-5"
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
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="title"
                    className="flex items-center gap-2 text-sm font-medium"
                  >
                    <Pencil size={15} className="text-muted-foreground" />
                    What are you calling this trip?
                  </Label>
                  <Input
                    id="title"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                  {field.state.meta.errors[0] && (
                    <p className="text-xs text-destructive">
                      {field.state.meta.errors[0]}
                    </p>
                  )}
                </div>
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
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="destination"
                    className="flex items-center gap-2 text-sm font-medium"
                  >
                    <MapPin size={15} className="text-muted-foreground" />
                    Where to?
                  </Label>
                  <Input
                    id="destination"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                  {field.state.meta.errors[0] && (
                    <p className="text-xs text-destructive">
                      {field.state.meta.errors[0]}
                    </p>
                  )}
                </div>
              )}
            </form.Field>

            {/* Description */}
            <form.Field name="description">
              {(field) => (
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="description"
                    className="flex items-center gap-2 text-sm font-medium"
                  >
                    <AlignLeft size={15} className="text-muted-foreground" />
                    What's the vibe?
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Activities, goals, anything goes..."
                    rows={3}
                    className="resize-none"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </div>
              )}
            </form.Field>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <form.Field name="startDate">
                {(field) => (
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="startDate"
                      className="flex items-center gap-2 text-sm font-medium"
                    >
                      <Calendar size={15} className="text-muted-foreground" />
                      Start Date
                    </Label>
                    <Input
                      id="startDate"
                      type="date"
                      className="cursor-pointer"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                  </div>
                )}
              </form.Field>

              <form.Field name="endDate">
                {(field) => (
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="endDate"
                      className="flex items-center gap-2 text-sm font-medium"
                    >
                      <Calendar size={15} className="text-muted-foreground" />
                      End Date (Returning)
                    </Label>
                    <Input
                      id="endDate"
                      type="date"
                      className="cursor-pointer"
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
                errors.length > 0 ? (
                  <p className="text-xs text-destructive -mt-2">{errors[0]}</p>
                ) : null
              }
            </form.Subscribe>

            {/* Invite friends */}
            <div className="flex flex-col gap-1.5">
              <Label className="flex items-center gap-2 text-sm font-medium">
                <Users size={15} className="text-muted-foreground" />
                Who's coming along?
              </Label>
              <div
                className="flex items-center justify-between rounded-md border border-input bg-background px-3 py-2.5 cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => setIsDrawerOpen(true)}
              >
                {selectedFriends.length === 0 ? (
                  <span className="text-sm text-muted-foreground">
                    Add friends to your trip...
                  </span>
                ) : (
                  <div className="flex items-center gap-2 flex-wrap">
                    {selectedFriends.map((friend) =>
                      friend ? (
                        <div
                          key={friend.id}
                          className="flex items-center gap-1.5"
                        >
                          <Avatar className="w-5 h-5">
                            <AvatarImage alt={friend.name} />
                            <AvatarFallback className="text-[8px]">
                              {friend.name.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm">{friend.name}</span>
                        </div>
                      ) : null,
                    )}
                  </div>
                )}
                <span className="text-xs font-medium text-primary ml-3 shrink-0">
                  {selectedFriendIds.size === 0
                    ? 'Browse'
                    : `${selectedFriendIds.size} added · Edit`}
                </span>
              </div>
            </div>

            {/* Submit */}
            <form.Subscribe selector={(s) => s.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-1"
                  size="lg"
                >
                  {isSubmitting ? 'Creating your trip...' : "Let's go  →"}
                </Button>
              )}
            </form.Subscribe>
          </form>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            You can edit all details after creating
          </p>
        </div>
      </div>
    </>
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
      <DrawerContent>
        <DrawerHeader className="border-b border-border pb-4">
          <DrawerTitle className="flex items-center gap-2">
            <Users size={18} />
            Invite friends
          </DrawerTitle>
          <DrawerDescription>
            Select everyone joining — confirm when you're done
          </DrawerDescription>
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
            const checked = draft.has(String(user.id))
            return (
              <div
                key={follow.id}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-colors ${
                  checked ? 'bg-muted' : 'hover:bg-muted/50'
                }`}
                onClick={() => handleToggle(String(user.id))}
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => handleToggle(String(user.id))}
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
                {checked && <Check size={16} className="text-primary" />}
              </div>
            )
          })}
        </div>

        <DrawerFooter className="border-t border-border pt-4 flex flex-col gap-2">
          <Button className="w-full" onClick={handleConfirm}>
            Confirm
            {draft.size > 0
              ? ` (${draft.size} friend${draft.size > 1 ? 's' : ''})`
              : ''}
          </Button>
          <DrawerClose asChild>
            <Button variant="outline" className="w-full">
              Cancel
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
