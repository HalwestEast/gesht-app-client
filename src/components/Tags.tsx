import { HugeiconsIcon } from '@hugeicons/react'
import { Tag01Icon } from '@hugeicons/core-free-icons'
import type { Tag } from '@/hooks/api/getTagsQueryOptions'
import { Sticker } from '@/components/pop/Sticker'

/** Sticker colours, used in turn so neighbouring tags look different */
const TONES = ['white', 'yellow', 'sky', 'lime', 'violet', 'pink'] as const

/** A trip's tags as a row of stickers. */
export function Tags({ tags }: { tags: Array<Tag> }) {
  if (tags.length === 0) {
    return <p className="text-sm font-semibold text-ink/70">No tags yet</p>
  }

  return (
    <ul className="flex flex-wrap items-center gap-2.5">
      {tags.map((tag, i) => (
        <li key={tag.id} className="max-w-full">
          <Sticker
            tone={TONES[i % TONES.length]}
            // Every other sticker leans the other way, as if stuck on by hand
            tilt={i % 2 === 0 ? 'left' : 'right'}
            // Long tags may wrap instead of running off the card
            className="max-w-full whitespace-normal"
          >
            <HugeiconsIcon
              icon={Tag01Icon}
              size={12}
              strokeWidth={2.5}
              className="shrink-0"
            />
            <span dir="auto" className="min-w-0 wrap-break-word">
              {tag.name}
            </span>
          </Sticker>
        </li>
      ))}
    </ul>
  )
}
