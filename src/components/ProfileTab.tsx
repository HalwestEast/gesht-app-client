'use client'

import { useState } from 'react'
import { authClient } from '@/lib/auth-client'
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

interface EditProfileDrawerProps {
  initialName: string
  initialBio: string | null
  initialLocation: string | null
  onSave: (data: {
    name: string
    bio: string
    location: string
  }) => Promise<void>
}

function EditProfileDrawer({
  initialName,
  initialBio,
  initialLocation,
  onSave,
}: EditProfileDrawerProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(initialName)
  const [bio, setBio] = useState(initialBio ?? '')
  const [location, setLocation] = useState(initialLocation ?? '')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await onSave({ name, bio, location })
      setOpen(false)
      toast.success('Profile updated')
    } catch {
      toast.error('Failed to update profile')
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
            <Button onClick={handleSave} disabled={saving}>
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

  const name = user?.user.name ?? 'Traveller'
  const email = user?.user.email ?? '—'
  const image = user?.user.image ?? ''
  const location = (user?.user as any)?.location ?? null
  const bio = (user?.user as any)?.bio ?? null
  const tripCount = (user?.user as any)?.tripCount ?? 0

  async function handleSave(data: {
    name: string
    bio: string
    location: string
  }) {
    await authClient.updateUser({
      name: data.name,
      bio: data.bio || null,
      location: data.location || null,
    } as any)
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
            initialBio={bio}
            initialLocation={location}
            onSave={handleSave}
          />
        </div>
      </div>
    </div>
  )
}
