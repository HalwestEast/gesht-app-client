import { useEffect, useState } from 'react'
import { XIcon } from 'lucide-react'
import { Textarea } from './ui/textarea'
import { Button } from './ui/button'
import type { Tag } from '@/hooks/api/getTagsQueryOptions'
import { useUpdateTripTags } from '@/hooks/api/useUpdateTripTags'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Pattern } from '@/components/pop/Pattern'
import { TripStrip } from '@/components/trip-hero/TripStrip'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'

export function EditTags({
  open,
  setOpen,
  tags,
  tripId,
}: {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  tags?: Array<Tag>
  tripId: string
}) {
  const { mutate: createTags, isPending } = useUpdateTripTags()
  const [tagInput, setTagInput] = useState('')
  const [previewTags, setPreviewTags] = useState<Array<string>>([])
  const { palette, pattern, patternScale } = getTripTheme(Number(tripId))

  useEffect(() => {
    if (open && tags && tags.length > 0) {
      const tagNames = tags.map((tag) => tag.name)
      setPreviewTags(tagNames)
      setTagInput(tagNames.join(', '))
    } else if (open) {
      setPreviewTags([])
      setTagInput('')
    }
  }, [open, tags])

  useEffect(() => {
    const parsed = tagInput
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0)
    setPreviewTags(parsed)
  }, [tagInput])

  const handleSave = () => {
    if (previewTags.length > 0) {
      createTags(
        { tripId, tags: previewTags },
        {
          onSuccess: () => {
            setTagInput('')
            setPreviewTags([])
            setOpen(false)
          },
        },
      )
    } else {
      createTags(
        { tripId, tags: [] },
        {
          onSuccess: () => {
            setOpen(false)
          },
        },
      )
    }
  }

  const removeTag = (tagToRemove: string) => {
    const updatedTags = previewTags.filter((tag) => tag !== tagToRemove)
    setPreviewTags(updatedTags)
    setTagInput(updatedTags.join(', '))
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* pt-9 leaves room for the coloured strip along the top edge */}
      <DialogContent className="overflow-hidden pt-9">
        <TripStrip tripId={Number(tripId)} />
        <DialogHeader>
          <DialogTitle className="text-2xl font-black text-ink">
            Edit Tags
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="tag-input"
              className="block text-[11px] font-extrabold text-ink/60 uppercase"
            >
              Add tags separated by commas
            </label>
            <Textarea
              id="tag-input"
              dir="auto"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="e.g. Beach, Adventure, Family"
              disabled={isPending}
            />
          </div>

          {/* Preview: a pale panel in the trip's colours */}
          {previewTags.length > 0 && (
            <div
              className={cn(
                'relative overflow-hidden rounded-2xl border-2 border-ink p-4',
                palette.tint,
              )}
            >
              <Pattern
                name={pattern}
                seed={Number(tripId)}
                scale={patternScale}
                className="text-ink/[0.06]"
              />
              <div className="relative">
                <p className="mb-3 text-[11px] font-extrabold text-ink/60 uppercase">
                  Preview ({previewTags.length})
                </p>
                <ul className="flex flex-wrap gap-2">
                  {previewTags.map((tag, index) => (
                    <li
                      key={index}
                      className="inline-flex max-w-full items-center gap-1 rounded-full border-2 border-ink bg-white py-0.5 ps-3 pe-0.5 text-sm font-bold text-ink shadow-pop-sm"
                    >
                      <span dir="auto" className="min-w-0 wrap-break-word">
                        {tag}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        disabled={isPending}
                        aria-label={`Remove ${tag}`}
                        // The invisible ::after grows the tap area to 40px
                        className="relative flex size-7 shrink-0 items-center justify-center rounded-full transition-colors outline-none after:absolute after:-inset-1.5 hover:bg-rose-100 hover:text-rose-600 focus-visible:ring-4 focus-visible:ring-sky-300/70"
                      >
                        <XIcon className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button className="h-11" onClick={handleSave} disabled={isPending}>
            {isPending ? 'Saving...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
