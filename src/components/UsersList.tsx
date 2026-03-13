import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import type { FoundUser } from '@/hooks/api/useFindByUsername'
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
import { useFollowUser, useUnfollowUser } from '@/hooks/api/useFollow'
import { useFindUserByUsername } from '@/hooks/api/useFindByUsername'

export function UsersList() {
  const [username, setUsername] = useState('')
  const [foundUser, setFoundUser] = useState<FoundUser | null>(null)

  const followMutation = useFollowUser({
    onSuccess: (_, id) => {
      if (foundUser?.id === id)
        setFoundUser({ ...foundUser, isFollowing: true })
    },
  })

  const unfollowMutation = useUnfollowUser({
    onSuccess: (_, id) => {
      if (foundUser?.id === id)
        setFoundUser({ ...foundUser, isFollowing: false })
    },
  })

  const {
    mutate: findUser,
    isPending: isFinding,
    error: findError,
    reset,
  } = useFindUserByUsername({
    onSuccess: (user) => setFoundUser(user),
  })

  const handleSearch = () => {
    if (username.trim()) findUser(username.trim())
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value)
    if (foundUser || findError) {
      reset()
      setFoundUser(null)
    }
  }

  const isFollowLoading = (id: string) =>
    (followMutation.isPending && followMutation.variables === id) ||
    (unfollowMutation.isPending && unfollowMutation.variables === id)

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="flex gap-2">
        <Input
          placeholder="Search by username..."
          value={username}
          onChange={handleInputChange}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <Button onClick={handleSearch} disabled={isFinding || !username.trim()}>
          {isFinding ? 'Searching…' : 'Find'}
        </Button>
      </div>

      {/* Search error */}
      {findError && (
        <div className="flex items-center gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          {findError.message ?? 'No user found with that username.'}
        </div>
      )}

      {/* Search result */}
      {foundUser && (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Search result
          </p>
          <Item variant="outline" className="hover:bg-accent/40">
            <ItemContent>
              <Avatar>
                <AvatarImage src={foundUser.image ?? undefined} />
                <AvatarFallback>{foundUser.name[0]}</AvatarFallback>
              </Avatar>
              <div>
                <ItemTitle>{foundUser.name}</ItemTitle>
                <ItemDescription>@{foundUser.username}</ItemDescription>
              </div>
            </ItemContent>
            <ItemActions>
              <FollowButton
                isFollowing={foundUser.isFollowing}
                isLoading={isFollowLoading(foundUser.id)}
                onFollow={() => followMutation.mutate(foundUser.id)}
                onUnfollow={() => unfollowMutation.mutate(foundUser.id)}
              />
            </ItemActions>
          </Item>
        </div>
      )}
    </div>
  )
}

function FollowButton({
  isFollowing,
  isLoading,
  onFollow,
  onUnfollow,
}: {
  isFollowing: boolean
  isLoading: boolean
  onFollow: () => void
  onUnfollow: () => void
}) {
  return (
    <Button
      variant={isFollowing ? 'outline' : 'default'}
      size="sm"
      disabled={isLoading}
      onClick={isFollowing ? onUnfollow : onFollow}
    >
      {isLoading
        ? isFollowing
          ? 'Unfollowing…'
          : 'Following…'
        : isFollowing
          ? 'Unfollow'
          : 'Follow'}
    </Button>
  )
}
