import {
  Link,
  createFileRoute,
  redirect,
  useRouter,
} from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  BookOpen,
  ChevronRight,
  LogOut,
  User,
  UserMinus,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Follow, FollowingUser } from '@/hooks/api/useFollowing'
import type { PaletteName } from '@/lib/palettes'
import type { PatternName } from '@/lib/patterns'
import type { Trip as DiaryTrip } from '@/hooks/api/getTripsDiaryOptions'
import { AnimatedList } from '@/components/motion/AnimatedList'
import { Arrival } from '@/components/motion/Arrival'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useAuth } from '@/context/AuthContext'
import { getTripDiaryOptions } from '@/hooks/api/getTripsDiaryOptions'
import { useFollowing } from '@/hooks/api/useFollowing'
import getInitials from '@/utils/getInitials'
import { useUnfollowUser } from '@/hooks/api/useFollow'
import { useLastValue } from '@/hooks/useLastValue'
import { getPalette, pickPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { Pattern } from '@/components/pop/Pattern'
import { TripCover } from '@/components/trip-hero/TripCover'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { ProfileBanner, ProfileTab01 } from '@/components/ProfileTab'

export const Route = createFileRoute('/(app)/account')({
  beforeLoad: ({ context }) => {
    if (!context.auth.isAuthenticated && !context.auth.isLoading) {
      throw redirect({ to: '/auth/login' })
    }
  },
  component: RouteComponent,
})

// ── Shared bits for the Diary and Friends tabs ─────────────────────────────

/**
 * Lists of row cards: one column on phones, two from `sm` up. (grid-cols-1
 * lets the column shrink, so a very long name gets "…" instead of making
 * the page wider than the screen.)
 */
const LIST_GRID = 'grid grid-cols-1 gap-3 sm:grid-cols-2'

/** Lift a row card a little when it's hovered, and press it back in */
const ROW_HOVER =
  'transition-[translate,box-shadow] duration-300 hover:shadow-pop active:duration-75 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0'

/** Grey placeholder rows while a list loads. Set their height with `className`. */
function RowSkeletons({ className }: { className: string }) {
  return (
    <div className={LIST_GRID}>
      {[...Array(4)].map((_, i) => (
        <div
          key={i}
          className={cn(
            'rounded-2xl border-2 border-ink/15 bg-white motion-safe:animate-pulse',
            className,
          )}
        />
      ))}
    </div>
  )
}

function LoadError({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border-2 border-ink bg-rose-50 p-5 text-center text-sm font-bold text-rose-950 shadow-pop-sm">
      {children}
    </p>
  )
}

/** A friendly "nothing here yet" card, with an optional button */
function EmptyState({
  icon: Icon,
  palette,
  pattern,
  title,
  text,
  action,
}: {
  icon: LucideIcon
  palette: PaletteName
  pattern: PatternName
  title: string
  text: string
  action?: ReactNode
}) {
  return (
    <div className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop sm:p-6">
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl px-6 py-10 text-center',
          getPalette(palette).tint,
        )}
      >
        <Pattern name={pattern} className="text-ink/[0.06]" />
        <div className="relative flex flex-col items-center">
          <span className="flex size-14 -rotate-6 items-center justify-center rounded-2xl border-2 border-ink bg-white shadow-pop-sm">
            <Icon className="size-6 text-ink" strokeWidth={2.25} />
          </span>
          <p className="mt-4 text-lg font-black text-ink">{title}</p>
          <p className="mt-1 max-w-xs text-sm text-ink/70">{text}</p>
          {action && <div className="mt-5">{action}</div>}
        </div>
      </div>
    </div>
  )
}

// ── Diary ──────────────────────────────────────────────────────────────────

/** One diary entry: a small ticket with the trip's cover and name. */
function DiaryEntry({ trip }: { trip: DiaryTrip }) {
  return (
    <Link
      to="/trips/$id"
      params={{ id: String(trip.tripId) }}
      className={cn(
        'group block h-full overflow-hidden rounded-2xl border-2 border-ink bg-ink shadow-pop-sm',
        'outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70',
        ROW_HOVER,
      )}
    >
      <TripCover
        trip={{ id: trip.tripId, coverImage: trip.coverImage }}
        className="h-full"
      >
        <span className="flex items-center gap-3 px-4 pb-3.5">
          <span
            dir="auto"
            className="line-clamp-2 min-w-0 flex-1 text-lg leading-snug font-black wrap-break-word"
          >
            {trip.tripName}
          </span>
          <ChevronRight
            aria-hidden="true"
            className="size-5 shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5 rtl:rotate-180"
            strokeWidth={2.5}
          />
        </span>
      </TripCover>
    </Link>
  )
}

function DiaryTab({
  tripsDiary,
  isLoading,
  isError,
}: {
  tripsDiary: Array<DiaryTrip>
  isLoading: boolean
  isError: boolean
}) {
  if (isLoading) return <RowSkeletons className="h-32" />

  if (isError) {
    return <LoadError>Couldn't load your diary. Reload the page.</LoadError>
  }

  if (tripsDiary.length === 0) {
    return (
      <Arrival>
        <EmptyState
          icon={BookOpen}
          palette="citrus"
          pattern="scales"
          title="No trips yet"
          text="Add finished trips from their page."
          action={
            <Button asChild variant="outline" className="h-10">
              <Link to="/">View trips</Link>
            </Button>
          }
        />
      </Arrival>
    )
  }

  return (
    <Arrival items="li">
      <ul className={LIST_GRID}>
        {tripsDiary.map((trip) => (
          <li key={trip.tripId}>
            <DiaryEntry trip={trip} />
          </li>
        ))}
      </ul>
    </Arrival>
  )
}

// ── Friends ────────────────────────────────────────────────────────────────

function FriendsList({
  following,
  isLoading,
  isError,
  onUnfollow,
}: {
  following: Array<Follow>
  isLoading: boolean
  isError: boolean
  onUnfollow: (user: FollowingUser) => void
}) {
  if (isLoading) return <RowSkeletons className="h-16" />

  if (isError) {
    return <LoadError>Couldn't load your friends. Reload the page.</LoadError>
  }

  if (following.length === 0) {
    return (
      <Arrival>
        <EmptyState
          icon={Users}
          palette="lagoon"
          pattern="crosshatch"
          title="Not following anyone yet"
          text="Follow people to invite them to trips."
          action={
            <Button asChild variant="secondary" className="h-10">
              <Link to="/search">Find people</Link>
            </Button>
          }
        />
      </Arrival>
    )
  }

  return (
    <Arrival items="li">
      <AnimatedList className={LIST_GRID}>
        {following.map((follow) => {
          const user = follow.followingUser

          return (
            <li
              key={follow.id}
              className={cn(
                'flex items-center gap-2 rounded-2xl border-2 border-ink bg-white p-2 ps-3 shadow-pop-sm',
                ROW_HOVER,
              )}
            >
              <Link
                to="/profile/$username"
                params={{ username: user.username }}
                className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl py-1 outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70"
              >
                <Avatar className="size-11 border-2 border-ink">
                  <AvatarImage src={user.image} alt="" />
                  <AvatarFallback
                    className={cn(
                      'font-bold text-ink',
                      pickPalette(user.id).soft,
                    )}
                  >
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                {/* items-start: each line is only as wide as its text, so an
                  Arabic or Kurdish name still sits right next to the photo */}
                <span className="flex min-w-0 flex-col items-start">
                  <span
                    dir="auto"
                    className="max-w-full truncate font-black text-ink underline-offset-2 group-hover:underline"
                  >
                    {user.name}
                  </span>
                  <span className="max-w-full truncate text-sm font-semibold text-ink/60">
                    @{user.username}
                  </span>
                </span>
              </Link>

              <Button
                variant="outline"
                size="icon-lg"
                aria-label={`Unfollow ${user.name}`}
                className="shrink-0 hover:bg-rose-100 hover:text-rose-700"
                onClick={() => onUnfollow(user)}
              >
                <UserMinus className="size-4" strokeWidth={2.5} />
              </Button>
            </li>
          )
        })}
      </AnimatedList>
    </Arrival>
  )
}

function FriendsTab() {
  const { data: following = [], isLoading, isError } = useFollowing()
  const { mutate: unfollow, isPending } = useUnfollowUser()

  const [pendingUnfollow, setPendingUnfollow] = useState<{
    id: string
    name: string
  } | null>(null)
  // Keeps the name in the dialog while it closes
  const lastUnfollow = useLastValue(pendingUnfollow)

  const handleConfirmUnfollow = () => {
    if (!pendingUnfollow) return
    unfollow(pendingUnfollow.id, {
      onSettled: () => setPendingUnfollow(null),
    })
  }

  return (
    <>
      <FriendsList
        following={following}
        isLoading={isLoading}
        isError={isError}
        onUnfollow={(user) =>
          setPendingUnfollow({ id: user.id, name: user.name })
        }
      />

      <AlertDialog
        open={!!pendingUnfollow}
        onOpenChange={(open) => !open && setPendingUnfollow(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-black text-ink">
              {/* <bdi> keeps the "?" in place when the name is Arabic or Kurdish */}
              Unfollow <bdi>{lastUnfollow?.name}</bdi>?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-ink/70">
              You can follow them again later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="outline">Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmUnfollow}
              disabled={isPending}
            >
              {isPending ? 'Unfollowing...' : 'Unfollow'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

// ── Main ───────────────────────────────────────────────────────────────────
function RouteComponent() {
  const router = useRouter()
  const { logout } = useAuth()

  const { data: diary, isLoading, isError } = useQuery(getTripDiaryOptions())
  const tripsDiary = diary ?? []

  function handleSignOut() {
    logout()
    router.navigate({ to: '/auth/login' })
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      {/* The trips you've finished: the ones in your diary */}
      <ProfileBanner tripCount={diary?.length}>
        <Button variant="outline" onClick={handleSignOut} className="h-10">
          <LogOut className="size-4" strokeWidth={2.5} />
          Sign out
        </Button>
      </ProfileBanner>

      <Tabs defaultValue="profile" className="gap-5">
        {/* h-13: tall enough that each tab is a 40px tap target on phones */}
        <TabsList className="h-13 w-full">
          <TabsTrigger value="profile">
            <User />
            Profile
          </TabsTrigger>
          <TabsTrigger value="diary">
            <BookOpen />
            Diary
            {tripsDiary.length > 0 && (
              <span className="min-w-5 rounded-full bg-yellow-300 px-1.5 text-[11px] leading-5 font-black text-ink tabular-nums">
                {tripsDiary.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="friends">
            <Users />
            Friends
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <ProfileTab01 />
        </TabsContent>

        <TabsContent value="diary">
          <DiaryTab
            tripsDiary={tripsDiary}
            isLoading={isLoading}
            isError={isError}
          />
        </TabsContent>

        <TabsContent value="friends">
          <FriendsTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
