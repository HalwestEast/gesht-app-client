import { Pattern } from '@/components/pop/Pattern'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

/** A pale placeholder bar (the pulse stops for people who prefer less motion) */
function Bone({ className }: { className?: string }) {
  return (
    <Skeleton
      className={cn(
        'rounded-lg bg-ink/10 motion-reduce:animate-none',
        className,
      )}
    />
  )
}

/**
 * Loading state for a trip's page, in the same shapes as the real page:
 * top bar, header card (cover band, title block and ticket stub, see
 * components/trip-hero/TripHero.tsx), photos, tabs and members.
 */
export function TripDetailsSkeleton() {
  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top bar: back button and menu button */}
      <div className="flex items-center justify-between">
        <Bone className="size-10 rounded-full" />
        <Bone className="size-10 rounded-full" />
      </div>

      {/* Header card */}
      <section className="overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-pop">
        {/* Cover band: plain and patterned until the trip's colours arrive */}
        <div className="relative h-32 overflow-hidden border-b-2 border-ink bg-ink/5 sm:h-36">
          <Pattern name="topography" className="text-ink/10" />
          <div className="relative flex h-full flex-col justify-between p-4 sm:p-5">
            <Bone className="h-6 w-24 rounded-full" />
            <div className="space-y-2">
              <Bone className="h-9 w-16 rounded-xl" />
              <Bone className="h-3 w-24" />
            </div>
          </div>
        </div>

        {/* Title, place, tags and description */}
        <div className="space-y-3 p-5 sm:p-6">
          <Bone className="h-8 w-3/4 sm:h-10" />
          <Bone className="h-4 w-32" />
          <div className="flex gap-2">
            <Bone className="h-5 w-20 rounded-full" />
            <Bone className="h-5 w-24 rounded-full" />
          </div>
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-2/3" />
        </div>

        {/* Ticket stub: start, end and duration */}
        <div className="mx-5 border-t-2 border-dashed border-ink/20 sm:mx-6" />
        <div className="flex divide-x-2 divide-dashed divide-ink/15 px-1 py-4">
          {['Start', 'End', 'Duration'].map((column) => (
            <div key={column} className="flex-1 space-y-2 px-4 sm:px-5">
              <Bone className="h-3 w-12" />
              <Bone className="h-6 w-16 sm:w-24" />
            </div>
          ))}
        </div>
      </section>

      {/* Photos */}
      <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop-sm sm:p-6">
        <div className="flex items-center justify-between">
          <Bone className="h-6 w-24" />
          <Bone className="h-10 w-32 rounded-xl" />
        </div>
        <div className="mt-4 flex gap-3 overflow-hidden">
          {[1, 2, 3, 4, 5].map((photo) => (
            <Bone
              key={photo}
              className="aspect-[3/4] w-32 shrink-0 rounded-2xl sm:w-40"
            />
          ))}
        </div>
      </section>

      {/* Members / Comments tabs */}
      <Bone className="h-11 w-full rounded-2xl" />

      {/* Members: rows split by thin lines, like the real list */}
      <section className="divide-y divide-ink/10 rounded-3xl border-2 border-ink bg-white px-5 py-2 shadow-pop-sm sm:px-6">
        {[1, 2, 3].map((member) => (
          <div key={member} className="flex items-center gap-3 py-3">
            <Bone className="size-10 shrink-0 rounded-full" />
            <Bone className="h-4 w-32 sm:w-40" />
            <Bone className="ms-auto h-9 w-24 shrink-0 rounded-full" />
          </div>
        ))}
      </section>
    </div>
  )
}
