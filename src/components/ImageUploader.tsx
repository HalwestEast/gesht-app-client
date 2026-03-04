import { useRef } from 'react'
import { Pencil } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { useUploadThing } from '@/utils/uploadthing'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

export function ProfilePictureUpload() {
  const { data: session } = authClient.useSession()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const hasImage = !!session?.user.image

  const { startUpload, isUploading } = useUploadThing('profilePicture', {
    headers: () => ({
      Authorization: `Bearer ${session?.session.token}`,
    }),
    onClientUploadComplete: async (res) => {
      const imageUrl = res[0].ufsUrl
      await authClient.updateUser({ image: imageUrl })
    },
  })

  const handleRemove = async () => {
    await authClient.updateUser({ image: null })
  }

  return (
    <>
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

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            disabled={isUploading}
          >
            <Pencil className="h-3.5 w-3.5" />
            {isUploading ? 'Uploading...' : 'Edit photo'}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={() => fileInputRef.current?.click()}>
            {hasImage ? 'Choose another image' : 'Upload image'}
          </DropdownMenuItem>
          {hasImage && (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={handleRemove}
            >
              Remove photo
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
