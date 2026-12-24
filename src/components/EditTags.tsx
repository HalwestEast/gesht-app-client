import { useState } from 'react'
import { XIcon } from 'lucide-react'
import { Textarea } from './ui/textarea'
import { Button } from './ui/button'
import type { Tag } from '@/hooks/api/getTagsQueryOptions'
import { useUpdateTripTags } from '@/hooks/api/useUpdateTripTags'
import { useLastValue } from '@/hooks/useLastValue'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { SmoothHeight } from '@/components/motion/SmoothHeight'
import { Pattern } from '@/components/pop/Pattern'
import { TripStrip } from '@/components/trip-hero/TripStrip'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'

export function EditTags({
  open,
  setOpen,
  tags = [],
  tripId,
}: {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  tags?: Array<Tag>
  tripId: string
}) {
  const { mutate: saveTags, isPending } = useUpdateTripTags()
  const savedTags = tags.map((tag) => tag.name).join(', ')

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* pt-9 leaves room for the coloured strip along the top edge */}
      <DialogContent
        // Tells screen readers there's no description
        aria-describedby={undefined}
        className="overflow-hidden pt-9"
      >
        <TripStrip tripId={Number(tripId)} />
        <DialogHeader>
          <DialogTitle className="text-2xl font-black text-ink">
            Edit tags
          </DialogTitle>
        </DialogHeader>
        <TagsForm
          // Starts again if the saved tags change
          key={savedTags}
          savedTags={savedTags}
          tripId={tripId}
          isPending={isPending}
          onSave={(newTags) =>
            saveTags(
              { tripId, tags: newTags },
              { onSuccess: () => setOpen(false) },
            )
          }
        />
      </DialogContent>
    </Dialog>
  )
}

/** "Beach, Family" → ["Beach", "Family"] */
function toTags(text: string): Array<string> {
  return text
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0)
}

/** The text box, the preview and the button. They come and go with the dialog. */
function TagsForm({
  savedTags,
  tripId,
  isPending,
  onSave,
}: {
  /** The trip's tags, separated by commas */
  savedTags: string
  tripId: string
  isPending: boolean
  onSave: (tags: Array<string>) => void
}) {
  const [tagInput, setTagInput] = useState(savedTags)
  const tags = toTags(tagInput)
  // The last ones stay in the preview while it closes
  const shownTags = toTags(useLastValue(tags.join(',') || null) ?? '')
  const { palette, pattern, patternScale } = getTripTheme(Number(tripId))

  const removeTag = (tagToRemove: string) =>
    setTagInput(tags.filter((tag) => tag !== tagToRemove).join(', '))

  return (
    <>
      <div>
        <div className="space-y-2">
          <label
            htmlFor="tag-input"
            className="block text-[11px] font-extrabold text-ink/60 uppercase"
          >
            Separate tags with commas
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
        <SmoothHeight open={tags.length > 0}>
          <div className="pt-4">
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
                  Preview ({shownTags.length})
                </p>
                <ul className="flex flex-wrap gap-2">
                  {shownTags.map((tag, index) => (
                    <li
                      key={index}
                      className="inline-flex max-w-full animate-pop-in items-center gap-1 rounded-full border-2 border-ink bg-white py-0.5 ps-3 pe-0.5 text-sm font-bold text-ink shadow-pop-sm"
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
          </div>
        </SmoothHeight>
      </div>

      <DialogFooter>
        <Button
          className="h-11"
          onClick={() => onSave(tags)}
          disabled={isPending}
        >
          {isPending ? 'Saving...' : 'Save'}
        </Button>
      </DialogFooter>
    </>
  )
}
