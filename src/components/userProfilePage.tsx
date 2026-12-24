import { Link, useParams } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  PinLocation02Icon,
  UserAdd01Icon,
  UserQuestion01Icon,
  UserRemove01Icon,
} from '@hugeicons/core-free-icons'
import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import type { ReactNode } from 'react'
import { Arrival } from '@/components/motion/Arrival'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useUserProfile } from '@/hooks/api/useUserProfile'
import { useFollowUser, useUnfollowUser } from '@/hooks/api/useFollow'
import { pickPalette, toSeed } from '@/lib/palettes'
import { pickPattern, pickPatternScale } from '@/lib/patterns'
import { cn } from '@/lib/utils'

// ── helpers ────────────────────────────────────────────────────────────────
function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

/**
 * Every profile gets its own banner colour and pattern, picked from the
 * username, so a person's page always looks the same.
 */
function getProfileTheme(username: string) {
  return {
    palette: pickPalette(username),
    pattern: pickPattern(toSeed(username)),
    patternScale: pickPatternScale(toSeed(username)),
  }
}

// ── layout pieces ──────────────────────────────────────────────────────────
/**
 * The profile "postcard": a bright patterned banner on top, then a white
 * area for the details. Shared by the loading skeleton and the real page.
 */
function ProfileCard({
  username,
  children,
}: {
  username: string
  children: ReactNode
}) {
  const { palette, pattern, patternScale } = getProfileTheme(username)

  return (
    <article className="overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-pop">
      <div
        className={cn(
          'relative h-32 overflow-hidden bg-linear-to-br sm:h-40',
          palette.cover,
        )}
      >
        <Pattern name={pattern} scale={patternScale} className="text-ink/15" />
        {/* Two soft translucent "suns" give the banner some depth */}
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-14 size-56 rounded-full bg-white/30"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-12 left-1/2 size-28 rounded-full bg-white/20"
        />
      </div>
      <div className="border-t-2 border-ink px-5 pb-6 sm:px-8 sm:pb-8">
        {children}
      </div>
    </article>
  )
}

/** Pale placeholder bars (they stay still if the user prefers less motion) */
const SKELETON_BAR = 'bg-ink/10 motion-reduce:animate-none'

// ── skeleton ───────────────────────────────────────────────────────────────
function ProfileSkeleton({ username }: { username: string }) {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <ProfileCard username={username}>
        {/* Same spot as the real avatar, overlapping the banner */}
        <div className="relative -mt-12 size-24 rounded-full border-2 border-ink bg-white p-1 shadow-pop">
          <Skeleton className={cn('size-full rounded-full', SKELETON_BAR)} />
        </div>
        <Skeleton className={cn('mt-4 h-8 w-48', SKELETON_BAR)} />
        <Skeleton className={cn('mt-2 h-4 w-24', SKELETON_BAR)} />
        <div className="mt-5 flex gap-2.5">
          <Skeleton className={cn('h-6 w-32 rounded-full', SKELETON_BAR)} />
          <Skeleton className={cn('h-6 w-20 rounded-full', SKELETON_BAR)} />
        </div>
      </ProfileCard>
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
      toast.error(`Couldn't ${next ? 'follow' : 'unfollow'}. Try again.`)
    }
  }

  if (isLoading) return <ProfileSkeleton username={username} />

  if (isError || !profile) {
    const { palette, pattern, patternScale } = getProfileTheme(username)

    return (
      <div className="mx-auto w-full max-w-2xl">
        <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop sm:p-6">
          <div
            className={cn(
              'relative overflow-hidden rounded-2xl px-6 py-12 text-center',
              palette.tint,
            )}
          >
            <Pattern
              name={pattern}
              scale={patternScale}
              className="text-ink/6"
            />
            <div className="relative flex flex-col items-center">
              <span
                className={cn(
                  'grid size-14 place-items-center rounded-full border-2 border-ink text-ink shadow-pop-sm',
                  palette.soft,
                )}
              >
                <HugeiconsIcon
                  icon={UserQuestion01Icon}
                  size={26}
                  strokeWidth={2}
                />
              </span>
              <h1 className="mt-4 text-xl font-black text-ink">
                User not found
              </h1>
              {/* wrap-anywhere: a long username without spaces still wraps */}
              <p className="mt-1 max-w-xs text-sm text-balance wrap-anywhere text-ink/70">
                Check the spelling of <bdi>@{username}</bdi>.
              </p>
              <Button asChild variant="outline" className="mt-5 h-10">
                <Link to="/search">Find people</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    // The banner is there from the start (see ProfileSkeleton), so only what
    // was loading comes in
    <Arrival
      items="[data-arrives]"
      className="mx-auto flex w-full max-w-2xl flex-col gap-5"
    >
      <ProfileCard username={username}>
        {/* The avatar is pulled up (-mt-12) so it overlaps the banner's
            bottom edge; the follow button lines up with its bottom */}
        <div
          data-arrives
          className="relative -mt-12 flex items-end justify-between gap-3"
        >
          <Avatar className="size-24 border-2 border-ink shadow-pop">
            <AvatarImage src={profile.image ?? ''} alt={profile.name} />
            {/* Same soft colour as this person's avatar in search results */}
            <AvatarFallback
              className={cn(
                'text-3xl font-black text-ink',
                pickPalette(profile.id).soft,
              )}
            >
              {getInitials(profile.name)}
            </AvatarFallback>
          </Avatar>

          {/* Follow button — hidden on own profile */}
          {!profile.isOwnProfile && (
            <Button
              size="lg"
              variant={isFollowing ? 'outline' : 'secondary'}
              className="min-w-32 gap-1.5"
              disabled={isPending}
              onClick={handleFollowToggle}
            >
              <HugeiconsIcon
                // A new key pops the other icon in when you press the button
                key={String(isFollowing)}
                icon={isFollowing ? UserRemove01Icon : UserAdd01Icon}
                size={16}
                strokeWidth={2.2}
                className={cn(optimisticFollowing !== null && 'animate-pop-in')}
              />
              {isFollowing ? 'Unfollow' : 'Follow'}
            </Button>
          )}
        </div>

        {/* Name. The inner dir="auto" lets Arabic and Kurdish names read
            right-to-left while the heading stays lined up with the avatar. */}
        <div data-arrives>
          <h1 className="mt-4 text-3xl leading-tight font-black wrap-break-word text-ink sm:text-4xl">
            <span dir="auto">{profile.name}</span>
          </h1>
          <p className="mt-0.5 text-sm font-bold text-ink/60">
            @{profile.username}
          </p>
        </div>

        {/* Location and stats as stickers */}
        <div data-arrives className="mt-5 flex flex-wrap items-center gap-2.5">
          {profile.isOwnProfile && (
            <Sticker tone="lime" tilt="right">
              You
            </Sticker>
          )}
          {profile.location && (
            // Normal case and spacing: it's a place name the user typed,
            // possibly in Arabic or Kurdish script
            <Sticker className="max-w-full text-xs normal-case">
              <HugeiconsIcon
                icon={PinLocation02Icon}
                size={13}
                strokeWidth={2.5}
                className="shrink-0"
              />
              <span dir="auto" className="truncate">
                {profile.location}
              </span>
            </Sticker>
          )}
          <Sticker tone="yellow" tilt="right">
            <span className="text-[13px] font-black tabular-nums">
              {profile.tripCount}
            </span>
            {profile.tripCount === 1 ? 'Trip' : 'Trips'}
          </Sticker>
        </div>
      </ProfileCard>

      {/* Bio */}
      {profile.bio && (
        <section
          data-arrives
          className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop sm:p-6"
        >
          <h2 className="text-[11px] font-extrabold text-ink/60 uppercase">
            About
          </h2>
          <p
            dir="auto"
            className="mt-2 text-base leading-relaxed wrap-break-word text-ink/80"
          >
            {profile.bio}
          </p>
        </section>
      )}
    </Arrival>
  )
}
