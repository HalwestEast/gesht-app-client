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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import { useAddTripImage, useDeleteTripImage } from '@/hooks/api/useTripImages'
import { authClient } from '@/lib/auth-client'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { useUploadThing } from '@/utils/uploadthing'

/*
 * The trip's photos, shown like polaroids stuck in a scrapbook: a white
 * frame, an ink outline and a slight tilt. Tapping one opens it in a
 * full-screen viewer (the "lightbox").
 */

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

/** Round white button with an ink outline, used for the lightbox controls. */
const LIGHTBOX_BUTTON =
  'grid size-11 place-items-center rounded-full border-2 border-ink bg-white text-ink shadow-pop-sm outline-none transition-colors hover:bg-yellow-200 focus-visible:ring-4 focus-visible:ring-sky-300/70'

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

  // Same colour and pattern as the trip's card and header
  const { palette, pattern } = getTripTheme(Number(tripId))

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
      <section className="w-full rounded-3xl border-2 border-ink bg-white p-5 shadow-pop-sm sm:p-6">
        {/* Header: title, photo count and the upload button */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-black text-ink">Photos</h2>
            {images.length > 0 && (
              <Sticker tilt="none">{images.length}</Sticker>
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
                className="h-10"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Plus />
                {isUploading ? 'Uploading...' : 'Add photos'}
              </Button>
            </>
          )}
        </div>

        {/* Empty state: a pale panel in the trip's colours */}
        {images.length === 0 && (
          <div
            className={cn(
              'relative mt-5 overflow-hidden rounded-2xl px-6 py-10 text-center',
              palette.tint,
            )}
          >
            <Pattern
              name={pattern}
              seed={Number(tripId)}
              className="text-ink/[0.07]"
            />
            <div className="relative flex flex-col items-center gap-1.5">
              <span className="mb-2 grid size-14 rotate-3 place-items-center rounded-2xl border-2 border-ink bg-white text-ink shadow-pop-sm">
                <ImageIcon className="size-6" />
              </span>
              <p className="text-base font-black text-ink">No photos yet.</p>
              <p className="text-sm text-ink/70">
                Photos the group adds will show up here.
              </p>
              {isMember && (
                <Button
                  variant="outline"
                  className="mt-3 h-10"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Add the first photo
                </Button>
              )}
            </div>
          </div>
        )}

        {/*
          The photo strip scrolls sideways inside itself (never the page).
          The negative margins let it run to the card's edges; the padding
          leaves room for the hover lift.
        */}
        {images.length > 0 && (
          <ul className="-mx-5 mt-4 flex snap-x scroll-ps-5 gap-3 overflow-x-auto px-5 pt-1 pb-3 [scrollbar-color:var(--color-ink)_transparent] [scrollbar-width:thin] sm:-mx-6 sm:scroll-ps-6 sm:px-6">
            {images.map((image, i) => {
              const canDelete =
                isTripCreator || image.uploader.id === currentUserId

              return (
                <li
                  key={image.id}
                  // Lifts a little on hover
                  className="group relative shrink-0 snap-start transition-[translate] duration-200 motion-safe:hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(i)}
                    className="relative block overflow-hidden rounded-2xl border-2 border-ink outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70"
                  >
                    <img
                      src={image.url}
                      alt={`Trip photo ${i + 1}`}
                      className="aspect-3/4 w-32 object-cover sm:w-40"
                    />
                    {/* Who added it, in the photo's corner */}
                    <span
                      aria-hidden="true"
                      className="absolute start-2 bottom-2"
                    >
                      <PersonAvatar
                        name={image.uploader.name}
                        image={image.uploader.image}
                        seed={image.uploader.id ?? image.uploader.name}
                        size="sm"
                      />
                    </span>
                  </button>

                  {canDelete && (
                    <div className="absolute end-2 top-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          {/* A 40px tap area around a smaller white circle */}
                          <button
                            type="button"
                            aria-label="Photo options"
                            className="group/menu grid size-10 place-items-center rounded-full outline-none"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="grid size-8 place-items-center rounded-full border border-ink/15 bg-white/90 text-ink transition-colors group-hover/menu:bg-yellow-200 group-focus-visible/menu:ring-4 group-focus-visible/menu:ring-sky-300/70">
                              <MoreVertical className="size-4" />
                            </span>
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            variant="destructive"
                            className="gap-2 font-semibold"
                            onSelect={(e) => {
                              e.preventDefault()
                              setTimeout(
                                () => deleteImage.mutate(String(image.id)),
                                100,
                              )
                            }}
                          >
                            <Trash2 className="size-4" />
                            Delete photo
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Lightbox: one photo at a time on a dark backdrop */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-4 outline-none"
          onClick={closeLightbox}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          // Focus the viewer as it opens, so the arrow keys and Escape work straight away
          autoFocus
        >
          <Pattern
            name="topography"
            scale={1.5}
            className="text-white/[0.06]"
          />

          <button
            type="button"
            aria-label="Close"
            onClick={closeLightbox}
            className={cn(LIGHTBOX_BUTTON, 'absolute end-4 top-4 z-10')}
          >
            <X className="size-5" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation()
                goPrev()
              }}
              className={cn(
                LIGHTBOX_BUTTON,
                'absolute top-1/2 left-3 z-10 -translate-y-1/2 sm:left-6',
              )}
            >
              <ChevronLeft className="size-6" />
            </button>
          )}

          {/* The photo in a polaroid frame, with who added it underneath */}
          <figure
            className="relative max-w-full rounded-2xl border-2 border-ink bg-white p-2 sm:p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[lightboxIndex].url}
              alt={`Trip photo ${lightboxIndex + 1}`}
              className="max-h-[70vh] max-w-full rounded-lg border-2 border-ink object-contain"
            />
            <figcaption className="flex items-center gap-2 px-1 pt-2.5 pb-0.5 text-sm font-bold text-ink">
              <PersonAvatar
                name={images[lightboxIndex].uploader.name}
                image={images[lightboxIndex].uploader.image}
                seed={
                  images[lightboxIndex].uploader.id ??
                  images[lightboxIndex].uploader.name
                }
                size="sm"
              />
              <span className="min-w-0 truncate">
                <span dir="auto">{images[lightboxIndex].uploader.name}</span> ·{' '}
                {lightboxIndex + 1} / {images.length}
              </span>
            </figcaption>
          </figure>

          {images.length > 1 && (
            <button
              type="button"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation()
                goNext()
              }}
              className={cn(
                LIGHTBOX_BUTTON,
                'absolute top-1/2 right-3 z-10 -translate-y-1/2 sm:right-6',
              )}
            >
              <ChevronRight className="size-6" />
            </button>
          )}
        </div>
      )}
    </>
  )
}
