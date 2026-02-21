import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '@/components/ui/item'
import { useUsers } from '@/hooks/api/useUsers'
import { useFollowUser, useUnfollowUser } from '@/hooks/api/useFollow'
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

import { FaUserPlus } from 'react-icons/fa6'

export function UsersList() {
  const { data: users, isLoading, isError, error } = useUsers()
  const followMutation = useFollowUser()
  const unfollowMutation = useUnfollowUser()

  if (isLoading) return <p>Loading users...</p>
  if (isError) return <p>Error: {error.message}</p>
  if (!users || users.length === 0) return <p>No users found.</p>

  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" size="sm">
          <FaUserPlus /> Add Friends
        </Button>
      </DrawerTrigger>
      <DrawerContent className="min-h-[90dvh] px-2">
        <DrawerHeader>
          <DrawerTitle>Follow users</DrawerTitle>
        </DrawerHeader>
        <div className="space-y-2 flex flex-col w-full">
          {users.map((user) => (
            <Item
              key={user.id}
              variant="outline"
              className="hover:bg-accent/40"
            >
              <ItemContent>
                <Avatar>
                  <AvatarImage />
                  <AvatarFallback>{user.name[0]}</AvatarFallback>
                </Avatar>

                <div>
                  <ItemTitle className="text-base font-semibold">
                    {user.name}
                  </ItemTitle>
                  <ItemDescription className="text-sm text-muted-foreground">
                    {user.email}
                  </ItemDescription>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Joined: {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </ItemContent>

              <ItemActions>
                <Button
                  variant={user.isFollowing ? 'outline' : 'default'}
                  size="sm"
                  onClick={() =>
                    user.isFollowing
                      ? unfollowMutation.mutate(user.id)
                      : followMutation.mutate(user.id)
                  }
                >
                  {user.isFollowing ? 'Following' : 'Follow'}
                </Button>
              </ItemActions>
            </Item>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
