'use client'

import { useRef } from 'react'
import { authClient } from '@/lib/auth-client'
import { useUploadThing } from '@/utils/uploadthing'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Loader2, Camera } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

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
    <div className="flex flex-col items-center gap-2">
      {/* Avatar with overlay trigger */}
      <div className="relative group">
        <Avatar className="size-20 ring-2 ring-border">
          <AvatarImage src={image} alt={name} />
          <AvatarFallback className="text-lg font-semibold bg-stone-700 text-stone-100">
            {getInitials(name)}
          </AvatarFallback>
        </Avatar>

        {/* Click-to-upload overlay */}
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            'absolute inset-0 rounded-full flex items-center justify-center',
            'bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity',
            'disabled:cursor-not-allowed',
          )}
          aria-label="Change profile photo"
        >
          {isUploading ? (
            <Loader2 className="size-4 text-white animate-spin" />
          ) : (
            <Camera className="size-4 text-white" />
          )}
        </button>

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

      {/* Text actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="text-xs font-medium text-foreground underline-offset-2 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading
            ? 'Uploading…'
            : hasImage
              ? 'Change photo'
              : 'Upload photo'}
        </button>
        {hasImage && !isUploading && (
          <>
            <span className="text-muted-foreground text-xs">·</span>
            <button
              type="button"
              onClick={handleRemove}
              className="text-xs font-medium text-destructive underline-offset-2 hover:underline"
            >
              Remove
            </button>
          </>
        )}
      </div>
    </div>
  )
}
