import { useState } from 'react'
import { useParams } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { HugeiconsIcon } from '@hugeicons/react'
import { Tick02Icon, UserAdd02Icon } from '@hugeicons/core-free-icons'
import { Search } from 'lucide-react'
import { FaRegCircleXmark } from 'react-icons/fa6'
import { toast } from 'sonner'
import type { ReactNode } from 'react'
import type { UserSearchResult } from '@/hooks/api/useUserSearch'
import { AnimatedList } from '@/components/motion/AnimatedList'
import { Placeholder } from '@/components/motion/Arrival'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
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
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import { useFollowUser } from '@/hooks/api/useFollow'
import { useGetInviteUsers } from '@/hooks/api/useGetInviteUsers'
import { useRemoveMember } from '@/hooks/api/useRemoveMember'
import { useSendInvite } from '@/hooks/api/useSendInvite'
import { normalizeSearchText, useUserSearch } from '@/hooks/api/useUserSearch'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'

/** One person in the drawer's lists. The lists split rows with thin lines. */
const ROW = 'flex items-center gap-3 py-3'
const LIST = 'divide-y divide-ink/10'

/** A person's name and, when we know it, their @username (never an email). */
function PersonText({ name, username }: { name: string; username?: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-start">
      <p dir="auto" className="max-w-full truncate text-sm font-bold text-ink">
        {name}
      </p>
      {username && (
        <p className="max-w-full truncate text-xs text-ink/60">@{username}</p>
      )}
    </div>
  )
}

/** A quiet label at the end of a row, like "Invited" */
function DoneChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex shrink-0 animate-pop-in items-center gap-1 rounded-full border border-ink/15 bg-yellow-100 px-2.5 py-1 text-xs font-bold text-ink">
      <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={3} />
      {children}
    </span>
  )
}

/**
 * One search result. The server only lets you invite people you follow, so
 * someone you don't follow yet gets a "Follow" button first; once you follow
 * them, it turns into "Invite".
 */
function SearchResultRow({
  user,
  tripId,
  isMember,
  isInvited,
  isInviting,
  onInvite,
}: {
  user: UserSearchResult
  tripId: number
  isMember: boolean
  isInvited: boolean
  isInviting: boolean
  onInvite: (userId: string) => void
}) {
  const queryClient = useQueryClient()
  // Each row has its own follow request, so each button shows its own state
  const follow = useFollowUser()

  function handleFollow() {
    follow.mutate(user.id, {
      // They can be invited now, so refresh the "people you follow" list too
      onSuccess: () =>
        queryClient.invalidateQueries({
          queryKey: ['trips', tripId, 'invite-users'],
        }),
      onError: () => toast.error(`Couldn't follow ${user.name}`),
    })
  }

  let action: ReactNode
  if (isMember) {
    action = <DoneChip>On this trip</DoneChip>
  } else if (isInvited) {
    action = <DoneChip>Invited</DoneChip>
  } else if (user.isFollowing) {
    action = (
      <Button
        className="h-10"
        onClick={() => onInvite(user.id)}
        disabled={isInviting}
      >
        Invite
      </Button>
    )
  } else {
    action = (
      <Button
        variant="outline"
        className="h-10"
        // It turns pale while we wait; a longer text would push the name aside
        onClick={handleFollow}
        disabled={follow.isPending}
      >
        Follow
      </Button>
    )
  }

  return (
    <li className={ROW}>
      <PersonAvatar
        name={user.name}
        image={user.image}
        seed={user.id}
        size="lg"
      />
      <PersonText name={user.name} username={user.username} />
      {action}
    </li>
  )
}

/** Two placeholder rows while the first search results load */
function SearchSkeleton() {
  return (
    // It waits a moment, so it doesn't flash by when the results are quick
    <Placeholder
      aria-hidden="true"
      className={cn(
        LIST,
        'animate-in duration-300 fade-in delay-150 fill-mode-backwards',
      )}
    >
      {['w-32', 'w-24'].map((width) => (
        <div key={width} className={ROW}>
          <Skeleton className="size-10 shrink-0 rounded-full bg-ink/10 motion-reduce:animate-none" />
          <div className="flex-1 space-y-1.5">
            <Skeleton
              className={cn(
                'h-3.5 bg-ink/10 motion-reduce:animate-none',
                width,
              )}
            />
            <Skeleton className="h-3 w-20 bg-ink/10 motion-reduce:animate-none" />
          </div>
        </div>
      ))}
    </Placeholder>
  )
}

function InviteUsersDrawer({ tripId, trip }: { tripId: number; trip: any }) {
  const { id } = useParams({ from: '/(app)/trips/$id' })
  const [isOpen, setIsOpen] = useState(false)
  // People invited while this page is open, so their rows can show "Invited".
  // Ids are kept as strings: search results and the follow list use different types.
  const [invitedIds, setInvitedIds] = useState<Array<string>>([])
  const [searchInput, setSearchInput] = useState('')

  const removeMember = useRemoveMember()
  const { data: invitableUsers } = useGetInviteUsers(Number(id))
  const sendInvite = useSendInvite()
  const search = useUserSearch(searchInput)
  const isSearching = normalizeSearchText(searchInput).length > 0

  // Same colour and pattern as the trip's card and header
  const { palette, pattern, patternScale } = getTripTheme(tripId)

  const memberIds = new Set(
    (trip?.members ?? []).map((member: any) => String(member.user.id)),
  )

  const handleInvite = (userId: string | number) => {
    sendInvite.mutate(
      {
        tripId: Number(id),
        invitedUserId: userId,
      },
      {
        onSuccess: () => setInvitedIds((ids) => [...ids, String(userId)]),
        // The server explains what went wrong, e.g. "User is already invited"
        onError: (error) =>
          toast.error(error.message || "Couldn't send the invite"),
      },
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
          toast.success('Member removed', {
            position: 'top-center',
          })
        },
        onError: () => {
          toast.error("Couldn't remove the member", {
            position: 'top-center',
          })
        },
      },
    )
  }

  function renderSearchResults() {
    if (search.error) {
      return (
        <p className="py-4 text-sm font-semibold text-rose-700">
          {search.error.message}
        </p>
      )
    }
    if (!search.data) return <SearchSkeleton />
    if (search.data.users.length === 0) {
      // Old results are empty too: just wait for the new ones
      if (search.isPlaceholderData) return null
      return (
        <p className="py-4 text-sm text-ink/70">
          No results for “<bdi>{search.searchText}</bdi>”
        </p>
      )
    }
    return (
      <ul
        aria-label="Search results"
        className={cn(
          LIST,
          'transition-opacity',
          search.isPlaceholderData && 'opacity-60',
        )}
      >
        {search.data.users.map((user) => (
          <SearchResultRow
            key={user.id}
            user={user}
            tripId={tripId}
            isMember={memberIds.has(user.id)}
            isInvited={invitedIds.includes(user.id)}
            isInviting={sendInvite.isPending}
            onInvite={handleInvite}
          />
        ))}
      </ul>
    )
  }

  function renderPeopleYouFollow() {
    if (invitableUsers && invitableUsers.length === 0) {
      return (
        <div
          className={cn(
            'relative mt-2 overflow-hidden rounded-2xl px-6 py-10 text-center',
            palette.tint,
          )}
        >
          <Pattern
            name={pattern}
            seed={tripId}
            scale={patternScale}
            className="text-ink/[0.07]"
          />
          <div className="relative">
            <p className="text-base font-black text-ink">No one to invite</p>
            <p className="mt-1 text-sm text-ink/70">
              Follow people to invite them.
            </p>
          </div>
        </div>
      )
    }

    return (
      <>
        <p className="mt-3 text-[11px] font-extrabold text-ink/60 uppercase">
          People you follow
        </p>
        <ul className={LIST}>
          {invitableUsers?.map((user) => {
            const isInvited = invitedIds.includes(String(user.id))

            return (
              <li key={user.id} className={ROW}>
                <PersonAvatar
                  name={user.name}
                  image={user.avatar}
                  seed={user.id}
                  size="lg"
                />
                <PersonText name={user.name} />
                {isInvited ? (
                  <DoneChip>Invited</DoneChip>
                ) : (
                  <Button
                    className="h-10"
                    onClick={() => handleInvite(user.id)}
                    disabled={sendInvite.isPending}
                  >
                    Invite
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </>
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
          <HugeiconsIcon
            icon={UserAdd02Icon}
            className="motion-safe:group-hover/button:scale-110"
          />
        </Button>
      </DrawerTrigger>
      {/* Always equally tall, so nothing jumps while you search or go to the
          other tab. The lists take the space that's left, and scroll. */}
      <DrawerContent className="h-[min(80vh,36rem)]">
        {/* A phone-width column, centred on big screens */}
        <div className="mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col">
          <DrawerHeader>
            <DrawerTitle className="text-xl font-black text-ink">
              Members
            </DrawerTitle>
          </DrawerHeader>
          <Tabs
            defaultValue="trip-members"
            className="min-h-0 w-full flex-1 px-4"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="trip-members">On this trip</TabsTrigger>
              <TabsTrigger value="invite-friends">Invite</TabsTrigger>
            </TabsList>

            {/* The margin and padding cancel out: they keep shadows and focus
                rings from being cut off */}
            <TabsContent
              value="trip-members"
              className="-mx-2 overflow-y-auto px-2"
            >
              <AnimatedList className={LIST}>
                {trip?.members.map((member: any) => (
                  <li key={member.id} className={ROW}>
                    <PersonAvatar
                      name={member.user.name}
                      image={member.user.image}
                      seed={member.user.id}
                      size="lg"
                    />
                    <PersonText name={member.user.name} />
                    {member.role === 'admin' ? (
                      <span className="shrink-0 rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-white">
                        You
                      </span>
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
              </AnimatedList>
            </TabsContent>

            <TabsContent
              value="invite-friends"
              className="-mx-2 overflow-y-auto px-2"
            >
              {/* Search anyone, then follow and invite them */}
              <div className="relative mt-2">
                {search.isFetching && isSearching ? (
                  <Spinner className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink/60" />
                ) : (
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink/60"
                  />
                )}
                <Input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Name or @username"
                  aria-label="Search people to invite"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="search"
                  className="h-11 ps-9"
                />
              </div>

              {isSearching ? renderSearchResults() : renderPeopleYouFollow()}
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
