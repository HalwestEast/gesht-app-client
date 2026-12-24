import { HugeiconsIcon } from '@hugeicons/react'
import { Tag01Icon } from '@hugeicons/core-free-icons'
import type { Tag } from '@/hooks/api/getTagsQueryOptions'

/** A trip's tags as a row of quiet chips (the trip page keeps its loud bits to the cover). */
export function Tags({ tags }: { tags: Array<Tag> }) {
  if (tags.length === 0) {
    return <p className="text-sm font-semibold text-ink/70">No tags yet</p>
  }

  return (
    <ul className="flex flex-wrap items-center gap-2">
      {tags.map((tag) => (
        <li key={tag.id} className="max-w-full">
          {/* Long tags may wrap instead of running off the card */}
          <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-ink/15 bg-white px-2.5 py-0.5 text-xs font-bold text-ink">
            <HugeiconsIcon
              icon={Tag01Icon}
              size={12}
              strokeWidth={2.5}
              className="shrink-0 text-ink/60"
            />
            <span dir="auto" className="min-w-0 wrap-break-word">
              {tag.name}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
