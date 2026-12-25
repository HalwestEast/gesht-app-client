import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { AlertCircle, Search, SearchX, UserSearch } from 'lucide-react'
import { toast } from 'sonner'
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { UserSearchResult } from '@/hooks/api/useUserSearch'
import type { PaletteName } from '@/lib/palettes'
import type { PatternName } from '@/lib/patterns'
import { Placeholder } from '@/components/motion/Arrival'
import { Pattern } from '@/components/pop/Pattern'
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
import { getPalette, pickPalette } from '@/lib/palettes'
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
        <SearchMessage
          icon={UserSearch}
          palette="lagoon"
          pattern="dots"
          title="Follow people to invite them to trips"
        />
      )
    }

    if (error) {
      return (
        <SearchMessage
          icon={AlertCircle}
          palette="bubblegum"
          pattern="stripes"
          title="Search isn't working"
        >
          {error.message}
        </SearchMessage>
      )
    }

    // Nothing to show yet: waiting for the first results
    if (!data) return <ResultsSkeleton />

    if (data.users.length === 0) {
      // Old (placeholder) results are empty too: just wait for the new ones
      if (isPlaceholderData) return null
      return (
        <SearchMessage
          icon={SearchX}
          palette="citrus"
          pattern="zigzag"
          title={
            <>
              No results for “<bdi>{searchText}</bdi>”
            </>
          }
        />
      )
    }

    return (
      <div
        className={cn(
          'animate-in space-y-4 transition-opacity duration-300 fade-in',
          // Dim the previous results while the new ones load
          isPlaceholderData && 'opacity-60',
        )}
      >
        <ul role="list" aria-label="Search results" className="space-y-3">
          {data.users.map((user) => (
            <SearchResultRow key={user.id} user={user} />
          ))}
        </ul>
        {data.hasMore && (
          <div className="relative overflow-hidden rounded-2xl bg-sky-100 px-4 py-3.5 text-center">
            <Pattern name="rings" className="text-ink/6" />
            <p className="relative text-sm font-semibold text-balance text-ink/70">
              First {SEARCH_RESULTS_LIMIT} results. Type more to narrow down.
            </p>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* The search box overlaps the bottom edge of the page hero (see
          routes/(app)/search.tsx), lined up with the hero's title */}
      <div className="relative mx-6 -mt-6 sm:mx-8">
        {/* The search icon turns into a spinner while results load */}
        <span
          // A new key fades in the one that takes over
          key={String(isFetching && hasText)}
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 animate-in text-ink duration-300 fade-in"
        >
          {isFetching && hasText ? (
            <Spinner className="size-5" />
          ) : (
            <Search aria-hidden="true" className="size-5" />
          )}
        </span>
        <Input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Name or @username"
          aria-label="Search people by name or username"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="search"
          // dir="auto": Arabic and Kurdish text is typed right-to-left. The
          // padding is pl-/pr- (not ps-/pe-) so the icon keeps its space on the
          // left whichever way the text runs.
          dir="auto"
          className="h-12 rounded-2xl pr-4 pl-12 text-base shadow-pop md:text-base"
        />
      </div>

      {renderResults()}
    </div>
  )
}

/**
 * A friendly message for the hint, "no results" and error states: a white
 * card holding a pale patterned panel with an icon, a bold title and sometimes
 * a line of text.
 */
function SearchMessage({
  icon: Icon,
  palette,
  pattern,
  title,
  children,
}: {
  icon: LucideIcon
  palette: PaletteName
  pattern: PatternName
  title: ReactNode
  children?: ReactNode
}) {
  const colors = getPalette(palette)

  return (
    <div className="animate-in rounded-3xl border-2 border-ink bg-white p-5 shadow-pop duration-300 fade-in sm:p-6">
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl px-6 py-10 text-center',
          colors.tint,
        )}
      >
        <Pattern name={pattern} className="text-ink/6" />
        <div className="relative flex flex-col items-center">
          <span
            className={cn(
              'grid size-14 place-items-center rounded-full border-2 border-ink shadow-pop-sm',
              colors.soft,
            )}
          >
            <Icon aria-hidden="true" className="size-6 text-ink" />
          </span>
          {/* wrap-anywhere: a long search text without spaces still wraps */}
          <h2 className="mt-4 text-lg font-black text-balance wrap-anywhere text-ink">
            {title}
          </h2>
          {children && (
            <p className="mt-1 max-w-xs text-sm text-balance text-ink/70">
              {children}
            </p>
          )}
        </div>
      </div>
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
        className={cn(
          'relative gap-3 rounded-2xl p-3',
          // Lifts a little on hover, like a sticker being picked up
          'transition-[translate,box-shadow] duration-300 hover:shadow-pop motion-safe:hover:-translate-y-0.5',
          // Keyboard focus on the name link outlines the whole card
          'has-[a:focus-visible]:ring-4 has-[a:focus-visible]:ring-sky-300/70',
        )}
      >
        <ItemMedia>
          <Avatar className="size-11 border-2 border-ink">
            <AvatarImage src={user.image ?? undefined} alt="" />
            {/* Each person always gets the same soft colour (from their id) */}
            <AvatarFallback
              className={cn(
                'text-sm font-bold text-ink',
                pickPalette(user.id).soft,
              )}
            >
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
        </ItemMedia>

        <ItemContent className="min-w-0 gap-0.5">
          <ItemTitle className="max-w-full text-base font-extrabold text-ink">
            {/* dir="auto": Arabic and Kurdish names display right-to-left */}
            <Link
              to="/profile/$username"
              params={{ username: user.username }}
              dir="auto"
              className="min-w-0 truncate outline-none after:absolute after:inset-0 after:rounded-2xl"
            >
              {user.name}
            </Link>
          </ItemTitle>
          <ItemDescription className="truncate font-semibold text-ink/60">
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

/** Pale placeholder bars (they stay still if the user prefers less motion) */
const SKELETON_BAR = 'bg-ink/10 motion-reduce:animate-none'

function ResultsSkeleton() {
  // Same shape as the result rows above. It waits a moment before it shows, so
  // it doesn't flash by when the results are quick.
  return (
    <Placeholder
      className="animate-in space-y-3 duration-300 fade-in delay-150 fill-mode-backwards"
      aria-hidden="true"
    >
      {Array.from({ length: 3 }).map((_, i) => (
        <Item key={i} variant="outline" className="gap-3 rounded-2xl p-3">
          <ItemMedia>
            <Skeleton className={cn('size-11 rounded-full', SKELETON_BAR)} />
          </ItemMedia>
          <ItemContent className="gap-2">
            <Skeleton className={cn('h-4 w-32', SKELETON_BAR)} />
            <Skeleton className={cn('h-3.5 w-20', SKELETON_BAR)} />
          </ItemContent>
          <ItemActions>
            <Skeleton className={cn('h-10 w-24 rounded-xl', SKELETON_BAR)} />
          </ItemActions>
        </Item>
      ))}
    </Placeholder>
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
      // A bright yellow "Follow" invites a tap; "Unfollow" is plain white
      variant={isFollowing ? 'outline' : 'secondary'}
      // h-10: at least 40px tall, so it's easy to tap on a phone
      className="h-10 min-w-24"
      // It turns pale while we wait. A longer text ("Unfollowing…") would make
      // it wider and push the name aside.
      disabled={isLoading}
      onClick={isFollowing ? onUnfollow : onFollow}
    >
      {isFollowing ? 'Unfollow' : 'Follow'}
    </Button>
  )
}
