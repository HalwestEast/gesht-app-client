import { useParams } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  PinLocation02Icon,
  UserAdd01Icon,
  UserRemove01Icon,
} from '@hugeicons/core-free-icons'
import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useUserProfile } from '@/hooks/api/useUserProfile'
import { useFollowUser, useUnfollowUser } from '@/hooks/api/useFollow'

// ── helpers ────────────────────────────────────────────────────────────────
function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// ── skeleton ───────────────────────────────────────────────────────────────
function ProfileSkeleton() {
  return (
    <div className="w-full max-w-sm mx-auto pt-16 px-4 flex flex-col items-center gap-3">
      <Skeleton className="size-20 rounded-full" />
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-8 w-28 mt-2" />
      <Skeleton className="h-3 w-48 mt-4" />
      <Skeleton className="h-3 w-40" />
    </div>
  )
}

// ── stat pill ──────────────────────────────────────────────────────────────
function StatPill({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-5">
      <span className="text-xl font-bold tracking-tight tabular-nums leading-none">
        {value}
      </span>
      <span className="text-[11px] uppercase tracking-widest text-muted-foreground font-medium">
        {label}
      </span>
    </div>
  )
}

// ── main ───────────────────────────────────────────────────────────────────
export function UserProfilePage() {
  const { username } = useParams({ from: '/(app)/profile/$username' })
  const { data: profile, isLoading, isError } = useUserProfile(username)

  const followMutation = useFollowUser()
  const unfollowMutation = useUnfollowUser()

  // optimistic local state
  const [optimisticFollowing, setOptimisticFollowing] = useState<
    boolean | null
  >(null)
  const isFollowing = optimisticFollowing ?? profile?.isFollowing ?? false
  const isPending = followMutation.isPending || unfollowMutation.isPending

  async function handleFollowToggle() {
    if (!profile) return
    const next = !isFollowing
    setOptimisticFollowing(next)
    try {
      if (next) {
        await followMutation.mutateAsync(profile.id)
        toast.success(`Following ${profile.displayUsername ?? profile.name}`)
      } else {
        await unfollowMutation.mutateAsync(profile.id)
        toast.success(`Unfollowed ${profile.displayUsername ?? profile.name}`)
      }
    } catch {
      setOptimisticFollowing(!next) // revert
      toast.error('Something went wrong')
    }
  }

  if (isLoading) return <ProfileSkeleton />

  if (isError || !profile) {
    return (
      <div className="w-full max-w-sm mx-auto pt-24 px-4 text-center">
        <p className="text-sm text-muted-foreground">User not found.</p>
      </div>
    )
  }

  const tripCount = (profile as any).tripCount ?? 0

  return (
    <div className="w-full max-w-sm mx-auto px-4 pt-12 pb-16 flex flex-col items-center text-center">
      {/* Avatar */}
      <Avatar className="size-20 ring-4 ring-border shadow-md mb-4">
        <AvatarImage src={profile.image ?? ''} alt={profile.name} />
        <AvatarFallback className="text-lg font-semibold bg-stone-700 text-stone-100">
          {getInitials(profile.name)}
        </AvatarFallback>
      </Avatar>

      {/* Name */}
      <h1 className="text-lg font-semibold leading-tight tracking-tight">
        {profile.displayUsername ?? profile.name}
      </h1>
      {profile.displayUsername && (
        <p className="text-sm text-muted-foreground mt-0.5">
          @{profile.username}
        </p>
      )}

      {/* Location */}
      {profile.location && (
        <div className="flex items-center gap-1 text-muted-foreground mt-2">
          <HugeiconsIcon icon={PinLocation02Icon} size={13} strokeWidth={2} />
          <span className="text-xs">{profile.location}</span>
        </div>
      )}

      {/* Follow button — hidden on own profile */}
      {!profile.isOwnProfile && (
        <Button
          size="sm"
          variant={isFollowing ? 'outline' : 'default'}
          className="mt-4 gap-1.5 min-w-28"
          disabled={isPending}
          onClick={handleFollowToggle}
        >
          <HugeiconsIcon
            icon={isFollowing ? UserRemove01Icon : UserAdd01Icon}
            size={14}
            strokeWidth={2}
          />
          {isPending ? '…' : isFollowing ? 'Unfollow' : 'Follow'}
        </Button>
      )}

      {/* Stats */}
      <div className="flex items-center divide-x divide-border border border-border rounded-xl mt-6 overflow-hidden">
        <StatPill
          value={tripCount}
          label={tripCount === 1 ? 'Trip' : 'Trips'}
        />
      </div>

      {/* Bio */}
      {profile.bio && (
        <p className="text-sm text-muted-foreground leading-relaxed mt-5 max-w-xs">
          {profile.bio}
        </p>
      )}
    </div>
  )
}
