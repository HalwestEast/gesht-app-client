import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useFollowing } from '@/hooks/api/useFollowing'
import { useParams } from '@tanstack/react-router'
import { useGetInviteUsers } from '@/hooks/api/useGetInviteUsers'
import { useSendInvite } from '@/hooks/api/useSendInvite'
import { FaUserPlus } from 'react-icons/fa'
import { Badge } from './ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog'
import { AlertDialogTrigger } from '@radix-ui/react-alert-dialog'
import { FaRegCircleXmark } from 'react-icons/fa6'
import { useRemoveMember } from '@/hooks/api/useRemoveMember'
import { toast } from 'sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { UserAdd02Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'

function InviteUsersDrawer({ tripId, trip }: { tripId: number; trip: any }) {
  const { id } = useParams({ from: '/(app)/trips/$id' })
  const [isOpen, setIsOpen] = useState(false)

  const removeMember = useRemoveMember()
  const {
    data: invitableUsers,
    isLoading,
    error,
  } = useGetInviteUsers(Number(id))

  const sendInvite = useSendInvite()

  const handleInvite = (userId: number) => {
    sendInvite.mutate({
      tripId: Number(id),
      invitedUserId: userId,
    })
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
        <Button className="rounded-full" size={'icon'} variant="outline">
          <HugeiconsIcon icon={UserAdd02Icon} />
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{trip.title} Members</DrawerTitle>
        </DrawerHeader>
        <Tabs defaultValue="trip-members" className="w-full">
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="trip-members">Trip Members</TabsTrigger>
            <TabsTrigger value="invite-friends">Invite</TabsTrigger>
          </TabsList>
          <TabsContent
            value="trip-members"
            className="h-[calc(85vh-180px)] overflow-y-auto"
          >
            <div className="p-4 space-y-3">
              {trip?.members.map((member: any) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between rounded-xl border p-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {member.user.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{member.user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {member.user.email}
                      </p>
                    </div>
                  </div>
                  {member.role === 'admin' ? (
                    <Badge variant="default">you</Badge>
                  ) : (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          className="rounded-full"
                          variant="outline"
                          size="icon"
                          disabled={removeMember.isPending}
                        >
                          <FaRegCircleXmark />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Remove {member.user.name} from this trip?
                          </AlertDialogTitle>
                          {/* <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              account from our servers.
            </AlertDialogDescription> */}
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleRemoveMember(member.user.id)}
                          >
                            Remove
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>
          <TabsContent
            value="invite-friends"
            className="h-[calc(85vh-180px)] overflow-y-auto"
          >
            <div>
              <div className="space-y-3">
                {invitableUsers &&
                  invitableUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between rounded-xl border p-3"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {user.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <Button onClick={() => handleInvite(user.id)}>
                        Invite
                      </Button>
                    </div>
                  ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="outline">Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export default InviteUsersDrawer
