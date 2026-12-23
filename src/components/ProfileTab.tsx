'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { HugeiconsIcon } from '@hugeicons/react'
import { Edit02Icon, PinLocation02Icon } from '@hugeicons/core-free-icons'
import { toast } from 'sonner'
import { ProfilePictureUpload } from './ImageUploader'
import type { ReactNode } from 'react'
import { authClient } from '@/lib/auth-client'
import { useAuth } from '@/context/AuthContext'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { userSearchKeys } from '@/hooks/api/useUserSearch'
import { getPalette, pickPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import getInitials from '@/utils/getInitials'
import {
  USERNAME_TAKEN_MESSAGE,
  describeUsernameError,
  getUsernameProblem,
  isUsernameTakenError,
  normalizeUsername,
} from '@/utils/username'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

// The account page's colours: a pink banner with confetti
const ACCOUNT_PALETTE = getPalette('bubblegum')

// ── helpers ────────────────────────────────────────────────────────────────

interface MyProfile {
  id: string
  name: string
  /** '' if the account has no username yet */
  username: string
  email: string
  image: string
  createdAt: Date | undefined
  location: string | null
  bio: string | null
  tripCount: number
}

/** The signed-in user's profile, read from the session. */
function useMyProfile(): MyProfile {
  const { data: session } = authClient.useSession()
  const user = session?.user
  // bio, location and tripCount are extra fields from our server that the
  // auth client's types don't know about
  const extra = user as any

  return {
    id: user?.id ?? '',
    name: user?.name ?? 'Traveller',
    username: user?.username ?? '',
    email: user?.email ?? '—',
    image: user?.image ?? '',
    createdAt: user?.createdAt,
    location: extra?.location ?? null,
    bio: extra?.bio ?? null,
    tripCount: extra?.tripCount ?? 0,
  }
}

/** "September 2026", or null when the date is missing. */
function formatMonthYear(date: Date | undefined): string | null {
  if (!date) return null
  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return null
  return value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// ── EditProfileDrawer ──────────────────────────────────────────────────────

interface ProfileFormValues {
  name: string
  username: string
  bio: string
  location: string
}

interface EditProfileDrawerProps {
  initialName: string
  /** The saved username ('' if the account has none yet) */
  initialUsername: string
  initialBio: string | null
  initialLocation: string | null
  onSave: (data: ProfileFormValues) => Promise<void>
}

const usernameAvailableKey = (username: string) =>
  ['users', 'username-available', username] as const

/** Checks (after typing pauses) whether a new username is free. */
function useUsernameAvailability(username: string, shouldCheck: boolean) {
  const debounced = useDebouncedValue(username, 400)
  const isWaiting = shouldCheck && debounced !== username

  const query = useQuery({
    queryKey: usernameAvailableKey(debounced),
    queryFn: async () => {
      const { data, error } = await authClient.isUsernameAvailable({
        username: debounced,
      })
      if (error) throw new Error(error.message ?? 'Could not check username')
      return data.available
    },
    enabled: shouldCheck && !isWaiting,
    staleTime: 30_000,
    retry: false,
  })

  const isCurrent = shouldCheck && !isWaiting
  return {
    isChecking: isWaiting || query.isFetching,
    isAvailable: isCurrent ? query.data : undefined,
    checkFailed: isCurrent && query.isError,
  }
}

/** Form labels: small, bold and uppercase, like the labels on a ticket */
const LABEL_CLASS = 'text-xs font-extrabold tracking-wider text-ink uppercase'

function EditProfileDrawer({
  initialName,
  initialUsername,
  initialBio,
  initialLocation,
  onSave,
}: EditProfileDrawerProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(initialName)
  const [username, setUsername] = useState(initialUsername)
  const [bio, setBio] = useState(initialBio ?? '')
  const [location, setLocation] = useState(initialLocation ?? '')
  const [saving, setSaving] = useState(false)

  // Only a changed username needs checking. (The server reports your own
  // current username as "taken", so we must not ask about it.)
  const usernameChanged = username !== initialUsername
  const usernameProblem = usernameChanged ? getUsernameProblem(username) : null
  const { isChecking, isAvailable, checkFailed } = useUsernameAvailability(
    username,
    open && usernameChanged && !usernameProblem,
  )

  function getUsernameStatus(): {
    text: string
    tone: 'muted' | 'error' | 'ok'
  } {
    if (!usernameChanged) {
      return { text: '3–30 characters: a–z, 0–9, _ and .', tone: 'muted' }
    }
    if (usernameProblem) return { text: usernameProblem, tone: 'error' }
    if (isChecking) return { text: 'Checking…', tone: 'muted' }
    if (isAvailable === false) {
      return { text: USERNAME_TAKEN_MESSAGE, tone: 'error' }
    }
    if (isAvailable) return { text: `@${username} is available`, tone: 'ok' }
    if (checkFailed) {
      // The server checks again on save, so saving is still allowed
      return { text: "Couldn't check it right now.", tone: 'muted' }
    }
    return { text: '', tone: 'muted' }
  }
  const usernameStatus = getUsernameStatus()

  const canSave =
    !saving &&
    (!usernameChanged ||
      (!usernameProblem && !isChecking && isAvailable !== false))

  async function handleSave() {
    setSaving(true)
    try {
      await onSave({ name, username, bio, location })
      setOpen(false)
      toast.success('Profile updated')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update profile',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button className="h-10">
          <HugeiconsIcon icon={Edit02Icon} size={16} strokeWidth={2.2} />
          Edit profile
        </Button>
      </DrawerTrigger>

      <DrawerContent>
        {/* Title at the top, buttons at the bottom, and the fields in between
            scroll on short screens, so "Save changes" is always in reach */}
        <div className="mx-auto flex min-h-0 w-full max-w-md flex-col">
          <DrawerHeader className="pb-2">
            <DrawerTitle className="text-2xl font-black tracking-tight text-ink">
              Edit profile
            </DrawerTitle>
            <DrawerDescription className="text-sm font-medium text-ink/70">
              Change how other travellers see you.
            </DrawerDescription>
          </DrawerHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pt-2 pb-4">
            <ProfilePictureUpload />

            <div className="space-y-1.5">
              <Label htmlFor="name" className={LABEL_CLASS}>
                Name
              </Label>
              <Input
                id="name"
                dir="auto"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="username" className={LABEL_CLASS}>
                Username
              </Label>
              {/* Usernames only use a–z, 0–9, "_" and ".", so this field is
                  always left-to-right, with the "@" in front */}
              <div dir="ltr" className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-sm font-bold text-ink/60"
                >
                  @
                </span>
                <Input
                  id="username"
                  value={username}
                  // Same clean-up as the server: no spaces, no leading "@", lowercase
                  onChange={(e) =>
                    setUsername(normalizeUsername(e.target.value))
                  }
                  placeholder="your_name"
                  className="h-11 ps-7"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={usernameStatus.tone === 'error'}
                  aria-describedby="username-status"
                />
              </div>
              <p
                id="username-status"
                aria-live="polite"
                className={cn(
                  'min-h-4 text-xs font-semibold',
                  usernameStatus.tone === 'error' && 'text-rose-600',
                  usernameStatus.tone === 'ok' && 'text-emerald-700',
                  usernameStatus.tone === 'muted' && 'text-ink/70',
                )}
              >
                {usernameStatus.text}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location" className={LABEL_CLASS}>
                Location
              </Label>
              <Input
                id="location"
                dir="auto"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Tokyo, Japan"
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio" className={LABEL_CLASS}>
                Bio
              </Label>
              <Textarea
                id="bio"
                dir="auto"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell travellers a bit about yourself…"
                className="resize-none"
                rows={3}
              />
            </div>
          </div>

          {/* Dashed "ticket" line above the buttons */}
          <div
            aria-hidden="true"
            className="mx-4 border-t-2 border-dashed border-ink/20"
          />
          <DrawerFooter className="mt-0 grid grid-cols-2 gap-3">
            <DrawerClose asChild>
              <Button variant="outline" className="h-11">
                Cancel
              </Button>
            </DrawerClose>
            <Button onClick={handleSave} disabled={!canSave} className="h-11">
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

// ── ProfileBanner ──────────────────────────────────────────────────────────

/**
 * The bright header of the account page: your photo, name and @username,
 * stickers for your location and trips, and the "Edit profile" button.
 * `children` are extra buttons shown next to it (e.g. "Sign out").
 */
export function ProfileBanner({ children }: { children?: ReactNode }) {
  const profile = useMyProfile()
  const { refreshSession } = useAuth()
  const queryClient = useQueryClient()

  async function handleSave(data: ProfileFormValues) {
    const usernameChanged = data.username !== profile.username
    // better-auth returns errors instead of throwing them, so check `error`
    const { error } = await authClient.updateUser({
      name: data.name,
      bio: data.bio || null,
      location: data.location || null,
      // Only send the username when it changed: the server also copies it
      // into displayUsername, which we shouldn't reset otherwise.
      ...(usernameChanged ? { username: data.username } : {}),
    } as any)

    if (error) {
      // Someone took the name after our check: show it as taken by the field too
      if (isUsernameTakenError(error)) {
        queryClient.setQueryData(usernameAvailableKey(data.username), false)
      }
      throw new Error(
        describeUsernameError(error) ??
          error.message ??
          'Failed to update profile',
      )
    }

    // Show the new name/username everywhere: the session, profiles and search
    await refreshSession()
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['users', 'profile'] }),
      queryClient.invalidateQueries({ queryKey: userSearchKeys.all }),
    ])
  }

  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-3xl border-2 border-ink bg-linear-to-br shadow-pop',
        ACCOUNT_PALETTE.cover,
      )}
    >
      <Pattern name="confetti" className="text-ink/15" />
      {/* Two soft translucent "suns" give the banner some depth */}
      <div
        aria-hidden="true"
        className="absolute -top-20 -right-16 size-64 rounded-full bg-white/30"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 left-1/4 size-52 rounded-full bg-white/20"
      />

      <div className="relative flex flex-col gap-6 p-5 sm:p-8 md:flex-row md:items-end md:justify-between">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <Avatar className="size-20 border-[3px] border-ink shadow-pop sm:size-28">
            <AvatarImage src={profile.image} alt={profile.name} />
            <AvatarFallback
              className={cn(
                'text-2xl font-black text-ink sm:text-3xl',
                pickPalette(profile.id).soft,
              )}
            >
              {getInitials(profile.name)}
            </AvatarFallback>
          </Avatar>

          {/* items-start: each line is only as wide as its text, so an
              Arabic or Kurdish name still sits right next to the photo */}
          <div className="flex min-w-0 flex-col items-start">
            <Sticker>Account</Sticker>
            <h1
              dir="auto"
              className="mt-2.5 max-w-full text-2xl leading-tight font-black tracking-tight wrap-break-word text-ink sm:text-4xl"
            >
              {profile.name}
            </h1>
            {profile.username && (
              <p className="max-w-full truncate text-sm font-bold text-ink/80 sm:text-base">
                @{profile.username}
              </p>
            )}

            <div className="mt-3 flex max-w-full flex-wrap items-center gap-2">
              {profile.location && (
                // The place is shown as typed (normal-case), and a very long
                // one gets "…" instead of pushing the banner off the screen
                <Sticker tilt="none" className="max-w-full normal-case">
                  <HugeiconsIcon
                    icon={PinLocation02Icon}
                    size={12}
                    strokeWidth={2.5}
                    className="shrink-0"
                  />
                  <span dir="auto" className="min-w-0 truncate">
                    {profile.location}
                  </span>
                </Sticker>
              )}
              <Sticker tone="yellow" tilt="right">
                {profile.tripCount} {profile.tripCount === 1 ? 'Trip' : 'Trips'}
              </Sticker>
            </div>
          </div>
        </div>

        {/* Equal-width buttons side by side on phones, natural width above */}
        <div className="grid shrink-0 auto-cols-fr grid-flow-col gap-3 sm:flex">
          <EditProfileDrawer
            initialName={profile.name}
            initialUsername={profile.username}
            initialBio={profile.bio}
            initialLocation={profile.location}
            onSave={handleSave}
          />
          {children}
        </div>
      </div>
    </section>
  )
}

// ── ProfileTab ─────────────────────────────────────────────────────────────

function ProfileDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-extrabold tracking-widest text-ink/60 uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-bold wrap-break-word text-ink">{value}</dd>
    </div>
  )
}

/**
 * The "Profile" tab of the account page: your bio and account details.
 * (Your photo, name and location are in the ProfileBanner above the tabs.)
 */
export function ProfileTab01() {
  const profile = useMyProfile()
  const memberSince = formatMonthYear(profile.createdAt)

  return (
    <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop sm:p-6">
      <h2 className="text-lg font-black tracking-tight text-ink">About me</h2>

      {/* The bio sits on a pale pink "note" with a faint pattern */}
      <div
        className={cn(
          'relative mt-3 overflow-hidden rounded-2xl p-4 sm:p-5',
          ACCOUNT_PALETTE.tint,
        )}
      >
        <Pattern name="confetti" className="text-ink/[0.06]" />
        {profile.bio ? (
          <p
            dir="auto"
            className="relative text-base leading-relaxed font-semibold whitespace-pre-line text-ink sm:text-lg"
          >
            {profile.bio}
          </p>
        ) : (
          <div className="relative">
            <p className="font-black text-ink">No bio yet</p>
            <p className="mt-1 text-sm text-ink/70">
              Add a few words about yourself with Edit profile.
            </p>
          </div>
        )}
      </div>

      <div
        aria-hidden="true"
        className="my-5 border-t-2 border-dashed border-ink/20"
      />

      <dl className="grid gap-4 sm:grid-cols-2">
        <ProfileDetail label="Email" value={profile.email} />
        {memberSince && (
          <ProfileDetail label="Member since" value={memberSince} />
        )}
      </dl>
    </section>
  )
}
