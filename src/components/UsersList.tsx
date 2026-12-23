import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { AlertCircle, Search } from 'lucide-react'
import { toast } from 'sonner'
import type { UserSearchResult } from '@/hooks/api/useUserSearch'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { useFollowUser, useUnfollowUser } from '@/hooks/api/useFollow'
import {
  SEARCH_RESULTS_LIMIT,
  normalizeSearchText,
  useUserSearch,
} from '@/hooks/api/useUserSearch'
import { cn } from '@/lib/utils'
import getInitials from '@/utils/getInitials'

/** "Find people": search by name or username as you type. */
export function UsersList() {
  const [text, setText] = useState('')
  const { data, error, isFetching, isPlaceholderData, searchText } =
    useUserSearch(text)

  // Checked on the live text (not the debounced one), so clearing the box
  // shows the hint straight away.
  const hasText = normalizeSearchText(text).length > 0

  function renderResults() {
    if (!hasText) {
      return (
        <p className="text-sm text-muted-foreground">
          Type a name or @username to find people.
        </p>
      )
    }

    if (error) {
      return (
        <div className="flex items-center gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          {error.message}
        </div>
      )
    }

    // Nothing to show yet: waiting for the first results
    if (!data) return <ResultsSkeleton />

    if (data.users.length === 0) {
      // Old (placeholder) results are empty too: just wait for the new ones
      if (isPlaceholderData) return null
      return (
        <p className="text-sm text-muted-foreground">
          No people match “<bdi>{searchText}</bdi>”
        </p>
      )
    }

    return (
      <div
        className={cn(
          'space-y-3 transition-opacity',
          // Dim the previous results while the new ones load
          isPlaceholderData && 'opacity-60',
        )}
      >
        <ul role="list" aria-label="Search results" className="space-y-2">
          {data.users.map((user) => (
            <SearchResultRow key={user.id} user={user} />
          ))}
        </ul>
        {data.hasMore && (
          <p className="text-xs text-muted-foreground">
            Showing the first {SEARCH_RESULTS_LIMIT} matches. Type more to
            narrow it down.
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="relative">
        {/* The search icon turns into a spinner while results load */}
        {isFetching && hasText ? (
          <Spinner className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
        ) : (
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
        )}
        <Input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search by name or @username"
          aria-label="Search people by name or username"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="search"
          className="pl-9"
        />
      </div>

      {renderResults()}
    </div>
  )
}

function SearchResultRow({ user }: { user: UserSearchResult }) {
  // Each row has its own mutations, so each button shows its own loading state
  const follow = useFollowUser()
  const unfollow = useUnfollowUser()

  return (
    <li>
      {/* The name link stretches over the whole card (its ::after covers the
          card), so clicking anywhere opens the profile. The follow button
          sits above that layer (z-10), so clicking it only follows. */}
      <Item
        variant="outline"
        className="relative hover:bg-accent/40 has-[a:focus-visible]:border-ring has-[a:focus-visible]:ring-[3px] has-[a:focus-visible]:ring-ring/50"
      >
        <ItemMedia>
          <Avatar className="size-10">
            <AvatarImage src={user.image ?? undefined} alt="" />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
        </ItemMedia>

        <ItemContent className="min-w-0 gap-0.5">
          <ItemTitle className="max-w-full">
            {/* dir="auto": Arabic and Kurdish names display right-to-left */}
            <Link
              to="/profile/$username"
              params={{ username: user.username }}
              dir="auto"
              className="min-w-0 truncate outline-none after:absolute after:inset-0 after:rounded-md"
            >
              {user.name}
            </Link>
          </ItemTitle>
          <ItemDescription className="truncate">
            @{user.username}
          </ItemDescription>
        </ItemContent>

        <ItemActions className="relative z-10">
          <FollowButton
            isFollowing={user.isFollowing}
            isLoading={follow.isPending || unfollow.isPending}
            onFollow={() =>
              follow.mutate(user.id, {
                onError: () => toast.error(`Couldn't follow ${user.name}`),
              })
            }
            onUnfollow={() =>
              unfollow.mutate(user.id, {
                onError: () => toast.error(`Couldn't unfollow ${user.name}`),
              })
            }
          />
        </ItemActions>
      </Item>
    </li>
  )
}

function ResultsSkeleton() {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, i) => (
        <Item key={i} variant="outline">
          <ItemMedia>
            <Skeleton className="size-10 rounded-full" />
          </ItemMedia>
          <ItemContent className="gap-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3.5 w-20" />
          </ItemContent>
          <ItemActions>
            <Skeleton className="h-8 w-20" />
          </ItemActions>
        </Item>
      ))}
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
