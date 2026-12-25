import { useRef, useState } from 'react'
import { ImageIcon, MoreVertical, Plus, Trash2 } from 'lucide-react'
import type { TripPhoto } from '@/components/trip-sections/PhotoViewer'
import { AnimatedList } from '@/components/motion/AnimatedList'
import { FadeInImage } from '@/components/motion/FadeInImage'
import { SmoothHeight } from '@/components/motion/SmoothHeight'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Pattern } from '@/components/pop/Pattern'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import { PhotoViewer } from '@/components/trip-sections/PhotoViewer'
import { useAddTripImage, useDeleteTripImage } from '@/hooks/api/useTripImages'
import { authClient } from '@/lib/auth-client'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { useUploadThing } from '@/utils/uploadthing'

/*
 * The trip's photos, shown like polaroids stuck in a scrapbook: a white
 * frame, an ink outline and a slight tilt. Tapping one opens it in a
 * full-screen viewer (trip-sections/PhotoViewer.tsx).
 */

interface TripImagesProps {
  tripId: string
  images: Array<TripPhoto>
  isMember: boolean
  isTripCreator: boolean
}

export function TripImages({
  tripId,
  images,
  isMember,
  isTripCreator,
}: TripImagesProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  // The photo that's open in the viewer
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const deleteImage = useDeleteTripImage(tripId)

  const { data: session } = authClient.useSession()
  const addImage = useAddTripImage(tripId)

  const currentUserId = session?.user.id

  // Same colour and pattern as the trip's card and header
  const { palette, pattern, patternScale } = getTripTheme(Number(tripId))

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

  return (
    <>
      <section
        ref={sectionRef}
        className="w-full rounded-3xl border-2 border-ink bg-white p-5 shadow-pop-sm sm:p-6"
      >
        {/* Header: title and the upload button (the count is on the page's tab) */}
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-black text-ink">Photos</h2>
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
                <Plus className="motion-safe:group-hover/button:rotate-90" />
                {isUploading ? 'Uploading…' : 'Add photos'}
              </Button>
            </>
          )}
        </div>

        <SmoothHeight className="-mx-5 sm:-mx-6">
          {/* Empty state: a pale panel in the trip's colours */}
          {images.length === 0 && (
            <div
              className={cn(
                'relative mx-5 mt-5 animate-in overflow-hidden rounded-2xl px-6 py-10 text-center duration-300 fade-in sm:mx-6',
                palette.tint,
              )}
            >
              <Pattern
                name={pattern}
                seed={Number(tripId)}
                scale={patternScale}
                className="text-ink/[0.07]"
              />
              <div className="relative flex flex-col items-center gap-1.5">
                <span className="mb-2 grid size-14 rotate-3 place-items-center rounded-2xl border-2 border-ink bg-white text-ink shadow-pop-sm">
                  <ImageIcon className="size-6" />
                </span>
                <p className="text-base font-black text-ink">No photos yet</p>
              </div>
            </div>
          )}

          {/*
          The photo strip scrolls sideways inside itself (never the page), from
          one edge of the card to the other. The padding leaves room for the
          hover lift.
        */}
          {images.length > 0 && (
            <AnimatedList
              frameClassName="mt-4 overflow-x-clip"
              className="flex snap-x scroll-ps-5 gap-3 overflow-x-auto px-5 pt-1 pb-3 [scrollbar-color:var(--color-ink)_transparent] [scrollbar-width:thin] sm:scroll-ps-6 sm:px-6"
            >
              {images.map((image, i) => {
                const canDelete =
                  isTripCreator || image.uploader.id === currentUserId
                const isDeleting =
                  deleteImage.isPending &&
                  deleteImage.variables === String(image.id)

                return (
                  <li
                    key={image.id}
                    // Lifts a little on hover
                    className="group relative shrink-0 snap-start transition-[translate] duration-300 motion-safe:hover:-translate-y-0.5"
                  >
                    <button
                      type="button"
                      data-photo={image.id}
                      onClick={() => setOpenIndex(i)}
                      className={cn(
                        'relative block overflow-hidden rounded-2xl border-2 border-ink bg-ink/5 transition-opacity outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70',
                        isDeleting && 'opacity-50',
                      )}
                    >
                      <FadeInImage
                        src={image.url}
                        alt={`Trip photo ${i + 1}`}
                        className="aspect-3/4 w-32 object-cover transition-transform duration-500 motion-safe:group-hover:scale-105 sm:w-40"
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
                              <span className="grid size-8 place-items-center rounded-full border border-ink/15 bg-white/90 text-ink transition-[background-color,scale] group-hover/menu:bg-yellow-200 group-focus-visible/menu:ring-4 group-focus-visible/menu:ring-sky-300/70 motion-safe:group-active/menu:scale-90">
                                <MoreVertical className="size-4" />
                              </span>
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              variant="destructive"
                              className="gap-2 font-semibold"
                              onSelect={() =>
                                deleteImage.mutate(String(image.id))
                              }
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
            </AnimatedList>
          )}
        </SmoothHeight>
      </section>

      <PhotoViewer
        photos={images}
        index={openIndex}
        onChange={setOpenIndex}
        getThumbnail={(photo) =>
          sectionRef.current?.querySelector<HTMLElement>(
            `[data-photo="${photo.id}"]`,
          )
        }
      />
    </>
  )
}
