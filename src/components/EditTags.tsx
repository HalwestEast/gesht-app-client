import type { Tag } from '@/hooks/api/getTagsQueryOptions'
import { useUpdateTripTags } from '@/hooks/api/useUpdateTripTags'
import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from './ui/textarea'
import { Badge } from './ui/badge'
import { XIcon } from 'lucide-react'
import { Button } from './ui/button'

export function EditTags({
  open,
  setOpen,
  tags,
  tripId,
}: {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  tags?: Array<Tag>
  tripId: number
}) {
  const { mutate: createTags, isPending } = useUpdateTripTags()
  const [tagInput, setTagInput] = useState('')
  const [previewTags, setPreviewTags] = useState<Array<string>>([])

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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Tags</DialogTitle>
        </DialogHeader>

        <div className="px-4 space-y-4">
          <div>
            <label
              htmlFor="tag-input"
              className="text-sm font-medium mb-2 block text-muted-foreground"
            >
              Add tags separated by commas
            </label>
            <Textarea
              id="tag-input"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="e.g. Beach, Adventure, Family"
              disabled={isPending}
              className="border-dashed"
            />
          </div>

          {/* Preview Tags */}
          {previewTags.length > 0 && (
            <div className="rounded-lg border border-dashed p-4 bg-muted/30">
              <p className="text-xs font-medium text-muted-foreground mb-3">
                Preview ({previewTags.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {previewTags.map((tag, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="rounded-full border-dashed px-3 py-1.5 text-xs font-medium flex items-center gap-2"
                  >
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      className="hover:text-destructive transition-colors"
                      disabled={isPending}
                    >
                      <XIcon className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleSave} disabled={isPending}>
            {isPending ? 'Saving...' : 'Save Tags'}
          </Button>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
