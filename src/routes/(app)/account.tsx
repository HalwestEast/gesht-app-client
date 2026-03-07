import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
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
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { authClient } from '@/lib/auth-client'
import { useAuth } from '@/context/AuthContext'
import { getTripDiaryOptions } from '@/hooks/api/getTripsDiaryOptions'
import { useFollowing } from '@/hooks/api/useFollowing'
import { ProfilePictureUpload } from '@/components/ImageUploader'
import getInitials from '@/utils/getInitials'
import { useUnfollowUser } from '@/hooks/api/useFollow'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export const Route = createFileRoute('/(app)/account')({
  component: RouteComponent,
})

// ── Profile ────────────────────────────────────────────────────────────────
function ProfileTab() {
  const { data: user } = authClient.useSession()
  const name = user?.user.name ?? 'Traveller'
  const email = user?.user.email ?? '—'
  const image = user?.user.image ?? ''

  return (
    <div className="space-y-6">
      {/* Avatar + name */}
      <div className="flex items-center gap-4 border border-dashed rounded-lg p-4">
        <Avatar className="h-14 w-14">
          <AvatarImage src={image} alt={name} />
          <AvatarFallback>{getInitials(name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="font-semibold truncate">{name}</p>
          <p className="text-sm text-muted-foreground truncate">{email}</p>
        </div>
      </div>

      <Separator className="border-dashed" />
      <ProfilePictureUpload />
    </div>
  )
}

// ── Diary ──────────────────────────────────────────────────────────────────
function DiaryTab({
  tripsDiary,
  isLoading,
  isError,
}: {
  tripsDiary: Array<{ tripId: number; tripName: string }>
  isLoading: boolean
  isError: boolean
}) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-12 rounded-lg border border-dashed animate-pulse bg-muted/40"
          />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="border border-dashed rounded-lg p-6 text-center text-sm text-muted-foreground">
        Couldn't load your diary. Please try again.
      </div>
    )
  }

  if (tripsDiary.length === 0) {
    return (
      <div className="border border-dashed rounded-lg flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
        <BookOpen className="h-8 w-8 opacity-40" />
        <p className="text-sm">No trips recorded yet.</p>
      </div>
    )
  }

  return (
    <div className="border border-dashed rounded-lg divide-y divide-dashed">
      {tripsDiary.map((trip) => (
        <Link
          key={trip.tripId}
          to="/trips/$id"
          params={{ id: trip.tripId.toString() }}
          className="flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors group"
        >
          <span className="text-sm font-medium">{trip.tripName}</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
        </Link>
      ))}
    </div>
  )
}

// ── Friends ────────────────────────────────────────────────────────────────
function FriendsTab() {
  const { data: following = [] } = useFollowing()
  const { mutate: unfollow, isPending } = useUnfollowUser()

  const [pendingUnfollow, setPendingUnfollow] = useState<{
    id: string
    name: string
  } | null>(null)

  const handleConfirmUnfollow = () => {
    if (!pendingUnfollow) return
    unfollow(pendingUnfollow.id, {
      onSettled: () => setPendingUnfollow(null),
    })
  }

  return (
    <>
      <div className="border border-dashed rounded-lg divide-y divide-dashed">
        {following.map((follow) => {
          const user = follow.followingUser

          return (
            <div key={follow.id} className="flex items-center gap-3 px-4 py-3">
              <Avatar className="h-9 w-9 shrink-0">
                <AvatarImage src={user.image} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {user.username}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user.email}
                </p>
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                onClick={() =>
                  setPendingUnfollow({ id: user.id, name: user.name })
                }
              >
                <UserMinus className="h-4 w-4" />
              </Button>
            </div>
          )
        })}
      </div>

      <AlertDialog
        open={!!pendingUnfollow}
        onOpenChange={(open) => !open && setPendingUnfollow(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Unfollow {pendingUnfollow?.name}?
            </AlertDialogTitle>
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

  const {
    data: tripsDiary = [],
    isLoading,
    isError,
  } = useQuery(getTripDiaryOptions())

  function handleSignOut() {
    logout()
    router.navigate({ to: '/auth/login' })
  }

  return (
    <div className="mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="font-semibold">Account</h1>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="gap-2 text-xs"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </Button>
      </div>

      <Separator className="border-dashed" />

      {/* Tabs */}
      <Tabs defaultValue="profile">
        <TabsList className="w-full">
          <TabsTrigger value="profile" className="flex-1 gap-1.5">
            <User className="h-3.5 w-3.5" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="diary" className="flex-1 gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            Diary
            {tripsDiary.length > 0 && (
              <span className="ml-1 text-[10px] font-medium text-muted-foreground">
                {tripsDiary.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="friends" className="flex-1 gap-1.5">
            <Users className="h-3.5 w-3.5" />
            Friends
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4">
          <ProfileTab />
        </TabsContent>

        <TabsContent value="diary" className="mt-4">
          <DiaryTab
            tripsDiary={tripsDiary}
            isLoading={isLoading}
            isError={isError}
          />
        </TabsContent>

        <TabsContent value="friends" className="mt-4">
          <FriendsTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
