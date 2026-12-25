import { Placeholder } from '@/components/motion/Arrival'
import { PageHero } from '@/components/pop/PageHero'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

/** Pale placeholder shapes (they stay still if the user prefers less motion) */
const BONE = 'bg-ink/10 motion-reduce:animate-none'

/** How long the sentence is in each placeholder row, so they don't look alike */
const SENTENCES = ['w-3/5', 'w-2/5', 'w-1/2', 'w-2/3']

/**
 * What the activity page shows while it loads: the real header, then rows with
 * the size and shape of a notification (components/notifications/registry.tsx).
 */
export function ActivitySkeleton() {
  return (
    <>
      <PageHero
        palette="grape"
        pattern="zigzag"
        patternScale={1.25}
        title="Activity"
        description="Invites, follows and trip updates"
      >
        <Skeleton
          className={cn(
            'h-11 w-28 rounded-full border-2 border-ink/15 bg-white/60',
            'motion-reduce:animate-none',
          )}
        />
      </PageHero>

      <Placeholder aria-busy="true">
        <p role="status" className="sr-only">
          Loading activity
        </p>
        <div aria-hidden="true" className="flex flex-col gap-4">
          {SENTENCES.map((width) => (
            <div
              key={width}
              className="flex items-start gap-3 rounded-2xl border-2 border-ink bg-white p-3 shadow-pop-sm sm:gap-4 sm:p-4"
            >
              {/* The round badge with the photo tucked under it */}
              <div className="flex shrink-0">
                <Skeleton className={cn('size-10 rounded-full', BONE)} />
                <Skeleton className={cn('-ms-2 size-10 rounded-full', BONE)} />
              </div>
              <div className="flex-1 space-y-2 py-1">
                <Skeleton className={cn('h-3.5 max-w-full', BONE, width)} />
                <Skeleton className={cn('h-3 w-20', BONE)} />
              </div>
            </div>
          ))}
        </div>
      </Placeholder>
    </>
  )
}
