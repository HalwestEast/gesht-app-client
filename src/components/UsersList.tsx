import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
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
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { FaUserPlus } from 'react-icons/fa6'
import { useFindUserByUsername } from '@/hooks/api/useFindByUsername'

export function UsersList() {
  const [username, setUsername] = useState('')

  const { data: users, isLoading, isError, error } = useUsers()
  const followMutation = useFollowUser()
  const unfollowMutation = useUnfollowUser()
  const {
    mutate: findUser,
    data: foundUser,
    isPending: isFinding,
    error: findError,
    reset,
  } = useFindUserByUsername()

  const handleSearch = () => {
    if (username.trim()) findUser(username.trim())
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value)
    if (foundUser || findError) reset()
  }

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

        {/* Username search */}
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="Search by username..."
            value={username}
            onChange={handleInputChange}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button
            onClick={handleSearch}
            disabled={isFinding || !username.trim()}
          >
            {isFinding ? 'Searching...' : 'Find'}
          </Button>
        </div>

        {/* Search result */}
        {findError && (
          <p className="text-sm text-destructive mb-3">
            {(findError as Error).message}
          </p>
        )}
        {foundUser && (
          <div className="mb-4">
            <p className="text-xs text-muted-foreground mb-2">Result</p>
            <Item variant="outline" className="hover:bg-accent/40">
              <ItemContent>
                <Avatar>
                  <AvatarImage src={foundUser.image ?? undefined} />
                  <AvatarFallback>{foundUser.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <ItemTitle className="text-base font-semibold">
                    {foundUser.name}
                  </ItemTitle>
                  <ItemDescription className="text-sm text-muted-foreground">
                    @{foundUser.username}
                  </ItemDescription>
                </div>
              </ItemContent>
              <ItemActions>
                <Button
                  variant={foundUser.isFollowing ? 'outline' : 'default'}
                  size="sm"
                  onClick={() =>
                    foundUser.isFollowing
                      ? unfollowMutation.mutate(foundUser.id)
                      : followMutation.mutate(foundUser.id)
                  }
                >
                  {foundUser.isFollowing ? 'Following' : 'Follow'}
                </Button>
              </ItemActions>
            </Item>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  )
}
