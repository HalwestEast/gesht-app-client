import { HugeiconsIcon } from '@hugeicons/react'
import { Tag01Icon } from '@hugeicons/core-free-icons'
import { Badge } from './ui/badge'
import type {Tag} from '@/hooks/api/getTagsQueryOptions';




export function Tags({ tags }: { tags: Array<Tag> }) {
  return (
    <div>
      <div className="flex  gap-2 w-full">
        {/* Icon */}
        <div className="flex items-center justify-center w-9 h-9 rounded-full border  shrink-0">
          <HugeiconsIcon
            icon={Tag01Icon}
            size={18}
            strokeWidth={2}
            className="text-muted-foreground"
          />
        </div>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          {tags && tags.length > 0 ? (
            tags.map((tag) => (
              <Badge key={tag.id} variant="outline">
                {tag.name}
              </Badge>
            ))
          ) : (
            <span className="text-sm text-muted-foreground">No tags yet</span>
          )}
        </div>
      </div>
    </div>
  )
}
