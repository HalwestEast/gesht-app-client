'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { authClient } from '@/lib/auth-client'
import { useAuth } from '@/context/AuthContext'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { userSearchKeys } from '@/hooks/api/useUserSearch'
import { cn } from '@/lib/utils'
import {
  USERNAME_TAKEN_MESSAGE,
  describeUsernameError,
  getUsernameProblem,
  isUsernameTakenError,
  normalizeUsername,
} from '@/utils/username'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ProfilePictureUpload } from './ImageUploader'
import { HugeiconsIcon } from '@hugeicons/react'
import { PinLocation02Icon, Edit02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

// ── helpers ────────────────────────────────────────────────────────────────
function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// ── sub-components ─────────────────────────────────────────────────────────

interface TripCountBadgeProps {
  count: number
}

function TripCountBadge({ count }: TripCountBadgeProps) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-2xl font-bold tracking-tight leading-none tabular-nums">
        {count}
      </span>
      <span className="text-[11px] uppercase tracking-widest text-muted-foreground font-medium">
        {count === 1 ? 'Trip' : 'Trips'}
      </span>
    </div>
  )
}

interface LocationTagProps {
  location: string
}

function LocationTag({ location }: LocationTagProps) {
  return (
    <div className="flex items-center gap-1 text-muted-foreground">
      <HugeiconsIcon icon={PinLocation02Icon} size={15} strokeWidth={2} />
      <span className="text-sm">{location}</span>
    </div>
  )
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
        <Button variant="outline" size="sm" className="gap-1.5 mt-4">
          <HugeiconsIcon icon={Edit02Icon} size={14} strokeWidth={2} />
          Edit profile
        </Button>
      </DrawerTrigger>

      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Edit profile</DrawerTitle>
            <div className="mt-4">
              <ProfilePictureUpload />
            </div>
          </DrawerHeader>

          <div className="px-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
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
                  className="pl-7"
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
                  'min-h-4 text-xs',
                  usernameStatus.tone === 'error' && 'text-destructive',
                  usernameStatus.tone === 'ok' && 'text-emerald-600',
                  usernameStatus.tone === 'muted' && 'text-muted-foreground',
                )}
              >
                {usernameStatus.text}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Tokyo, Japan"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell travellers a bit about yourself…"
                className="resize-none"
                rows={3}
              />
            </div>
          </div>

          <DrawerFooter>
            <Button onClick={handleSave} disabled={!canSave}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

// ── ProfileTab ─────────────────────────────────────────────────────────────
export function ProfileTab01() {
  const { data: user } = authClient.useSession()
  const { refreshSession } = useAuth()
  const queryClient = useQueryClient()

  const name = user?.user.name ?? 'Traveller'
  const username = user?.user.username ?? ''
  const email = user?.user.email ?? '—'
  const image = user?.user.image ?? ''
  const location = (user?.user as any)?.location ?? null
  const bio = (user?.user as any)?.bio ?? null
  const tripCount = (user?.user as any)?.tripCount ?? 0

  async function handleSave(data: ProfileFormValues) {
    const usernameChanged = data.username !== username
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
    <div className="w-full max-w-lg mx-auto">
      {/* ── Card ── */}
      <div>
        <div className="px-5 pt-5 pb-5 flex flex-col items-center text-center">
          {/* Avatar */}
          <Avatar className="size-16 ring-4 ring-card shadow-md mb-3">
            <AvatarImage src={image} alt={name} />
            <AvatarFallback className="text-base font-semibold bg-stone-700 text-stone-100">
              {getInitials(name)}
            </AvatarFallback>
          </Avatar>

          {/* Name + email */}
          <div className="space-y-0.5 mb-2">
            <h2 className="text-base font-semibold leading-tight tracking-tight truncate">
              {name}
            </h2>
            <p className="text-sm text-muted-foreground truncate">{email}</p>
          </div>

          {/* Location */}
          {location && (
            <div className="mb-3">
              <LocationTag location={location} />
            </div>
          )}

          {/* Trip count */}
          <TripCountBadge count={tripCount} />

          {/* Bio */}
          {bio && (
            <p className="text-sm text-muted-foreground leading-relaxed pt-3 mt-3 w-full">
              {bio}
            </p>
          )}

          {/* Edit button */}
          <EditProfileDrawer
            initialName={name}
            initialUsername={username}
            initialBio={bio}
            initialLocation={location}
            onSave={handleSave}
          />
        </div>
      </div>
    </div>
  )
}
