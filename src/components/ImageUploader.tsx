'use client'

import { useRef } from 'react'
import { Camera, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { authClient } from '@/lib/auth-client'
import { pickPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { useUploadThing } from '@/utils/uploadthing'
import getInitials from '@/utils/getInitials'
import { Pattern } from '@/components/pop/Pattern'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

/*
 * The profile photo picker at the top of "Edit profile": a pale pink panel
 * (the account page's colour) with the photo on one side and the buttons on
 * the other. Clicking the photo itself also opens the file picker.
 */
export function ProfilePictureUpload() {
  const { data: session } = authClient.useSession()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const name = session?.user.name ?? 'User'
  const image = session?.user.image ?? ''
  const hasImage = !!session?.user.image

  const { startUpload, isUploading } = useUploadThing('profilePicture', {
    headers: () => ({
      Authorization: `Bearer ${session?.session.token}`,
    }),
    onClientUploadComplete: async (res) => {
      const imageUrl = res[0].ufsUrl
      await authClient.updateUser({ image: imageUrl })
      toast.success('Photo updated')
    },
    onUploadError: () => {
      toast.error('Failed to upload photo')
    },
  })

  const handleRemove = async () => {
    await authClient.updateUser({ image: null })
    toast.success('Photo removed')
  }

  return (
    <div className="relative flex items-center gap-4 overflow-hidden rounded-2xl border-2 border-ink bg-pink-50 p-4">
      <Pattern name="confetti" className="text-ink/[0.07]" />

      <div className="relative shrink-0">
        <Avatar className="size-16 border-2 border-ink">
          <AvatarImage src={image} alt={name} />
          <AvatarFallback
            className={cn(
              'text-lg font-black text-ink',
              pickPalette(session?.user.id ?? name).soft,
            )}
          >
            {getInitials(name)}
          </AvatarFallback>
        </Avatar>

        {/* The whole photo is a button. A dark layer with a camera shows on
            hover, on keyboard focus and while uploading. */}
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="group/photo absolute inset-0 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70 disabled:cursor-not-allowed"
          aria-label="Change profile photo"
        >
          <span
            className={cn(
              'flex size-full items-center justify-center rounded-full bg-ink/60 opacity-0 transition-opacity',
              'group-hover/photo:opacity-100 group-focus-visible/photo:opacity-100',
              isUploading && 'opacity-100',
            )}
          >
            {isUploading ? (
              <Loader2 className="size-5 text-white motion-safe:animate-spin" />
            ) : (
              <Camera className="size-5 text-white" />
            )}
          </span>
        </button>

        {/* Small camera sticker, so touch users can see the photo can change */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -end-1 -bottom-1 flex size-6 items-center justify-center rounded-full border-2 border-ink bg-yellow-300"
        >
          <Camera className="size-3 text-ink" strokeWidth={2.5} />
        </span>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          disabled={isUploading}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) startUpload([file])
            e.target.value = ''
          }}
        />
      </div>

      <div className="relative min-w-0">
        <p className="text-[11px] font-extrabold tracking-widest text-ink/70 uppercase">
          Profile photo
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-10"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploading
              ? 'Uploading…'
              : hasImage
                ? 'Change photo'
                : 'Upload photo'}
          </Button>
          {hasImage && !isUploading && (
            <Button
              type="button"
              variant="ghost"
              className="h-10 text-rose-700 hover:bg-rose-100"
              onClick={handleRemove}
            >
              Remove
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
