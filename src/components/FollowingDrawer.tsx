import { useState } from 'react'
import { useParams } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { Tick02Icon, UserAdd02Icon } from '@hugeicons/core-free-icons'
import { FaRegCircleXmark } from 'react-icons/fa6'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import { useGetInviteUsers } from '@/hooks/api/useGetInviteUsers'
import { useSendInvite } from '@/hooks/api/useSendInvite'
import { useRemoveMember } from '@/hooks/api/useRemoveMember'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'

/** A person in one of the drawer's lists: a white pop card. */
const ROW =
  'flex items-center gap-3 rounded-2xl border-2 border-ink bg-white p-3 shadow-pop-sm'

/** Name and email next to the avatar. */
function PersonText({ name, email }: { name: string; email: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-start">
      <p dir="auto" className="max-w-full truncate text-sm font-bold text-ink">
        {name}
      </p>
      <p className="max-w-full truncate text-xs text-ink/60">{email}</p>
    </div>
  )
}

function InviteUsersDrawer({ tripId, trip }: { tripId: number; trip: any }) {
  const { id } = useParams({ from: '/(app)/trips/$id' })
  const [isOpen, setIsOpen] = useState(false)
  // People invited while this page is open, so their rows can show "Invited"
  const [invitedIds, setInvitedIds] = useState<Array<number>>([])

  const removeMember = useRemoveMember()
  const { data: invitableUsers } = useGetInviteUsers(Number(id))

  const sendInvite = useSendInvite()

  // Same colour and pattern as the trip's card and header
  const { palette, pattern } = getTripTheme(tripId)

  const handleInvite = (userId: number) => {
    sendInvite.mutate(
      {
        tripId: Number(id),
        invitedUserId: userId,
      },
      { onSuccess: () => setInvitedIds((ids) => [...ids, userId]) },
    )
  }

  const handleRemoveMember = (memberId: number) => {
    removeMember.mutate(
      {
        tripId: tripId,
        memberId: memberId,
      },
      {
        onSuccess: () => {
          toast.success('Member removed successfully', {
            position: 'top-center',
          })
        },
        onError: () => {
          toast.error('Failed to remove member', {
            position: 'top-center',
          })
        },
      },
    )
  }

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="secondary"
          size="icon"
          aria-label="Invite people"
          className="size-10 rounded-full"
        >
          <HugeiconsIcon icon={UserAdd02Icon} />
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        {/* A phone-width column, centred on big screens */}
        <div className="mx-auto w-full max-w-lg">
          <DrawerHeader>
            <DrawerTitle className="text-xl font-black tracking-tight text-ink">
              <span dir="auto">{trip.title}</span> Members
            </DrawerTitle>
          </DrawerHeader>
          <Tabs defaultValue="trip-members" className="w-full px-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="trip-members">Trip Members</TabsTrigger>
              <TabsTrigger value="invite-friends">Invite</TabsTrigger>
            </TabsList>

            {/* Lists scroll inside the drawer; the small end/bottom padding keeps the card shadows visible */}
            <TabsContent
              value="trip-members"
              className="h-[calc(85vh-180px)] overflow-y-auto"
            >
              <ul className="space-y-3 pt-2 pe-1 pb-2">
                {trip?.members.map((member: any) => (
                  <li key={member.id} className={ROW}>
                    <PersonAvatar
                      name={member.user.name}
                      image={member.user.image}
                      seed={member.user.id}
                      size="lg"
                    />
                    <PersonText
                      name={member.user.name}
                      email={member.user.email}
                    />
                    {member.role === 'admin' ? (
                      <Sticker tone="ink" tilt="right">
                        you
                      </Sticker>
                    ) : (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label={`Remove ${member.user.name}`}
                            className="size-10 shrink-0 rounded-full hover:bg-rose-100"
                            disabled={removeMember.isPending}
                          >
                            <FaRegCircleXmark />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Remove <span dir="auto">{member.user.name}</span>{' '}
                              from this trip?
                            </AlertDialogTitle>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              variant="destructive"
                              onClick={() => handleRemoveMember(member.user.id)}
                            >
                              Remove
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent
              value="invite-friends"
              className="h-[calc(85vh-180px)] overflow-y-auto"
            >
              {invitableUsers && invitableUsers.length === 0 && (
                <div
                  className={cn(
                    'relative mt-2 overflow-hidden rounded-2xl px-6 py-10 text-center',
                    palette.tint,
                  )}
                >
                  <Pattern name={pattern} className="text-ink/[0.07]" />
                  <div className="relative">
                    <p className="text-base font-black tracking-tight text-ink">
                      No one to invite right now
                    </p>
                    <p className="mt-1 text-sm text-ink/70">
                      People you can invite will show up here.
                    </p>
                  </div>
                </div>
              )}

              <ul className="space-y-3 pt-2 pe-1 pb-2">
                {invitableUsers &&
                  invitableUsers.map((user) => {
                    const isInvited = invitedIds.includes(user.id)

                    return (
                      <li
                        key={user.id}
                        className={cn(ROW, isInvited && 'bg-yellow-100')}
                      >
                        <PersonAvatar
                          name={user.name}
                          image={user.avatar}
                          seed={user.id}
                          size="lg"
                        />
                        <PersonText name={user.name} email={user.email} />
                        {isInvited ? (
                          <Sticker tone="yellow" tilt="right">
                            <HugeiconsIcon
                              icon={Tick02Icon}
                              size={12}
                              strokeWidth={3}
                            />
                            Invited
                          </Sticker>
                        ) : (
                          <Button
                            className="h-10"
                            onClick={() => handleInvite(user.id)}
                          >
                            Invite
                          </Button>
                        )}
                      </li>
                    )
                  })}
              </ul>
            </TabsContent>
          </Tabs>

          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="outline" className="h-10">
                Close
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

export default InviteUsersDrawer
