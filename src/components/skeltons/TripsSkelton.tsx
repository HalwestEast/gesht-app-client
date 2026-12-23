import type { PaletteName } from '@/lib/palettes'
import type { PatternName } from '@/lib/patterns'
import { Pattern } from '@/components/pop/Pattern'
import { TripsHero } from '@/components/trips/TripsHero'
import { Skeleton } from '@/components/ui/skeleton'
import { getPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'

/*
 * What the home page shows while the trips load: the real header, then
 * placeholders with the same size and shape as the filter chips and the trip
 * cards (components/TripCard.tsx), so nothing jumps when the trips arrive.
 */

/** A soft ink bar standing in for text. It stays still if the user prefers less motion. */
function Bar({ className }: { className?: string }) {
  return (
    <Skeleton
      className={cn(
        'rounded-full bg-ink/10 motion-reduce:animate-none',
        className,
      )}
    />
  )
}

export default function TripsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-5">
      <p role="status" className="sr-only">
        Loading your trips
      </p>

      <TripsHero>
        {/* Count stickers: a row on phones, a stack from sm up */}
        <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
          <Bar className="h-7 w-26 bg-white/60" />
          <Bar className="h-7 w-28 bg-white/60" />
          <Bar className="h-7 w-20 bg-white/60" />
        </div>
      </TripsHero>

      {/* Filter chips: All, Ongoing, Planning, Completed */}
      <div className="flex flex-wrap gap-2">
        {['w-14', 'w-24', 'w-26', 'w-28'].map((width) => (
          <Bar
            key={width}
            className={cn('h-10 border-2 border-ink/15 bg-white md:h-8', width)}
          />
        ))}
      </div>

      {/* Same layout as the real trip list in routes/(app)/index.tsx */}
      <div className="space-y-8 md:grid md:grid-cols-2 md:gap-5 md:space-y-0">
        <div className="grid gap-5 md:contents">
          <TripCardSkeleton
            palette="bubblegum"
            pattern="stripes"
            titleWidth="w-2/3"
          />
        </div>

        <div className="grid gap-5 md:contents">
          <TripCardSkeleton
            palette="lagoon"
            pattern="zigzag"
            titleWidth="w-1/2"
          />
          <TripCardSkeleton palette="lime" pattern="waves" titleWidth="w-3/5" />
          <TripCardSkeleton palette="grape" pattern="plus" titleWidth="w-2/5" />
        </div>
      </div>
    </div>
  )
}

function TripCardSkeleton({
  palette,
  pattern,
  titleWidth,
}: {
  palette: PaletteName
  pattern: PatternName
  /** Width class for the title bar, so the cards don't all look the same */
  titleWidth: string
}) {
  // Same shape as components/TripCard.tsx: cover, title block, ticket stub
  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-pop">
      {/* Cover in a soft trip colour: status sticker + countdown */}
      <div
        className={cn(
          'relative h-36 overflow-hidden',
          getPalette(palette).soft,
        )}
      >
        <Pattern name={pattern} className="text-ink/10" />
        <div className="relative flex h-full flex-col justify-between p-4">
          <Bar className="h-6 w-24 border-2 border-ink/20 bg-white/80" />
          <div className="space-y-2">
            <Bar className="h-9 w-16 rounded-xl" />
            <Bar className="h-3 w-24" />
          </div>
        </div>
      </div>

      {/* Title, place, description */}
      <div className="space-y-2.5 border-t-2 border-ink p-5">
        <Bar className={cn('h-6', titleWidth)} />
        <Bar className="h-4 w-28" />
        <Bar className="h-3.5 w-3/4" />
      </div>

      {/* Ticket stub: dates + travellers */}
      <div className="mx-5 border-t-2 border-dashed border-ink/20" />
      <div className="flex items-center justify-between px-5 py-3.5">
        <Bar className="h-3.5 w-28" />
        <div className="flex -space-x-1.5">
          {[0, 1, 2].map((i) => (
            <Bar key={i} className="size-7 border-2 border-white" />
          ))}
        </div>
      </div>
    </div>
  )
}
