import { useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  MoreVertical,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useUploadThing } from '@/utils/uploadthing'
import { authClient } from '@/lib/auth-client'
import { useAddTripImage, useDeleteTripImage } from '@/hooks/api/useTripImages'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface TripImage {
  id: number
  url: string
  uploader: {
    id: string | undefined
    name: string
    image?: string | null
  }
}

interface TripImagesProps {
  tripId: string
  images: Array<TripImage>
  isMember: boolean
  isTripCreator: boolean
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function TripImages({
  tripId,
  images,
  isMember,
  isTripCreator,
}: TripImagesProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const deleteImage = useDeleteTripImage(tripId)

  const { data: session } = authClient.useSession()
  const addImage = useAddTripImage(tripId)

  const currentUserId = session?.user.id

  const { startUpload, isUploading } = useUploadThing('imageUploader', {
    headers: () => ({
      Authorization: `Bearer ${session?.session.token}`,
    }),
    onClientUploadComplete: async (res) => {
      for (const file of res) {
        await addImage.mutateAsync(file.ufsUrl)
      }
    },
  })

  const openLightbox = (index: number) => setLightboxIndex(index)
  const closeLightbox = () => setLightboxIndex(null)

  const goNext = () => {
    if (lightboxIndex === null) return
    setLightboxIndex((lightboxIndex + 1) % images.length)
  }

  const goPrev = () => {
    if (lightboxIndex === null) return
    setLightboxIndex((lightboxIndex - 1 + images.length) % images.length)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') goNext()
    if (e.key === 'ArrowLeft') goPrev()
    if (e.key === 'Escape') closeLightbox()
  }

  return (
    <>
      <section className="w-full rounded-2xl border border-dashed bg-background p-2 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold tracking-tight">Photos</h2>
            {images.length > 0 && (
              <span className="text-sm text-muted-foreground">
                ({images.length})
              </span>
            )}
          </div>
          {isMember && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                disabled={isUploading}
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? [])
                  if (files.length) startUpload(files)
                  e.target.value = ''
                }}
              />
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Plus className="h-3.5 w-3.5" />
                {isUploading ? 'Uploading...' : 'Add photos'}
              </Button>
            </>
          )}
        </div>

        {/* Empty state */}
        {images.length === 0 && (
          <div className="border border-dashed rounded-lg flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
            <ImageIcon className="h-8 w-8 opacity-40" />
            <p className="text-sm">No photos yet.</p>
            {isMember && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={() => fileInputRef.current?.click()}
              >
                Add the first photo
              </Button>
            )}
          </div>
        )}

        {/* Horizontal scroll strip */}
        {images.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {images.map((image, i) => {
              const canDelete =
                isTripCreator || image.uploader.id === currentUserId

              return (
                <div key={image.id} className="relative h-48 w-36 shrink-0">
                  <button
                    onClick={() => openLightbox(i)}
                    className="w-full h-full rounded-lg overflow-hidden border border-dashed bg-muted/30 hover:opacity-90 transition-opacity"
                  >
                    <img
                      src={image.url}
                      alt={`Trip photo ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent rounded-lg" />
                    <div className="absolute bottom-2 left-2">
                      <Avatar className="h-7 w-7 ring ring-white/60">
                        <AvatarImage src={image.uploader.image ?? ''} />
                        <AvatarFallback className="text-[10px]">
                          {getInitials(image.uploader.name)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </button>

                  {canDelete && (
                    <div className="absolute top-2 right-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            className="bg-black/50 hover:bg-black/70 text-white rounded-full p-1 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="h-3.5 w-3.5" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive gap-2"
                            onSelect={(e) => {
                              e.preventDefault()
                              setTimeout(
                                () => deleteImage.mutate(String(image.id)),
                                100,
                              )
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                            Delete photo
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
          onClick={closeLightbox}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          >
            <X className="h-6 w-6" />
          </button>

          <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
            <Avatar className="h-6 w-6 ring-2 ring-white/30">
              <AvatarImage src={images[lightboxIndex].uploader.image ?? ''} />
              <AvatarFallback className="text-[10px]">
                {getInitials(images[lightboxIndex].uploader.name)}
              </AvatarFallback>
            </Avatar>
            <span className="text-white/60 text-sm">
              {images[lightboxIndex].uploader.name} · {lightboxIndex + 1} /{' '}
              {images.length}
            </span>
          </div>

          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                goPrev()
              }}
              className="absolute left-4 text-white/70 hover:text-white transition-colors p-2"
            >
              <ChevronLeft className="h-8 w-8" />
            </button>
          )}

          <img
            src={images[lightboxIndex].url}
            alt={`Trip photo ${lightboxIndex + 1}`}
            className="max-h-[85vh] max-w-[85vw] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />

          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                goNext()
              }}
              className="absolute right-4 text-white/70 hover:text-white transition-colors p-2"
            >
              <ChevronRight className="h-8 w-8" />
            </button>
          )}
        </div>
      )}
    </>
  )
}
