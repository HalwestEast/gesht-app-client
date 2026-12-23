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
 * top bar, hero (cover, description and ticket stub, see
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

      {/* Hero */}
      <section className="overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-pop">
        {/* Cover: plain and patterned until the trip's colours arrive */}
        <div className="relative overflow-hidden border-b-2 border-ink bg-ink/5">
          <Pattern name="dots" className="text-ink/10" />
          <div className="relative flex flex-col gap-6 p-5 sm:gap-8 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <Bone className="h-6 w-24 rounded-full" />
              <Bone className="h-20 w-28 rotate-3 rounded-2xl sm:h-28 sm:w-36" />
            </div>
            <div className="space-y-3">
              <Bone className="h-9 w-3/4 sm:h-14" />
              <Bone className="h-5 w-32" />
            </div>
            <div className="flex gap-2.5">
              <Bone className="h-6 w-24 -rotate-3 rounded-full" />
              <Bone className="h-6 w-20 rotate-2 rounded-full" />
              <Bone className="h-6 w-24 -rotate-3 rounded-full" />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2.5 p-5 sm:px-8 sm:py-6">
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-2/3" />
        </div>

        {/* Ticket stub: start, end and duration */}
        <div className="mx-5 border-t-2 border-dashed border-ink/20 sm:mx-8" />
        <div className="flex divide-x-2 divide-dashed divide-ink/20 px-1 py-4 sm:px-2 sm:py-5">
          {['Start', 'End', 'Duration'].map((column) => (
            <div key={column} className="flex-1 space-y-2 px-4 sm:px-6">
              <Bone className="h-3 w-12" />
              <Bone className="h-6 w-16 sm:h-8 sm:w-28" />
            </div>
          ))}
        </div>
      </section>

      {/* Photos */}
      <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop sm:p-6">
        <div className="flex items-center justify-between">
          <Bone className="h-6 w-24" />
          <Bone className="h-10 w-32 rounded-xl" />
        </div>
        <div className="mt-5 flex gap-4 overflow-hidden">
          {[1, 2, 3, 4, 5].map((photo) => (
            <Bone
              key={photo}
              className="aspect-[3/4] w-32 shrink-0 rounded-2xl sm:w-40"
            />
          ))}
        </div>
      </section>

      {/* Members / Comments tabs */}
      <Bone className="h-13 w-full rounded-2xl" />

      {/* Members */}
      <section className="space-y-3 rounded-3xl border-2 border-ink bg-white p-5 shadow-pop sm:p-6">
        {[1, 2, 3].map((member) => (
          <div
            key={member}
            className="flex items-center gap-3 rounded-2xl border-2 border-ink/15 p-3"
          >
            <Bone className="size-10 shrink-0 rounded-full" />
            <Bone className="h-4 w-32 sm:w-40" />
            <Bone className="ms-auto h-9 w-24 shrink-0 rounded-full" />
          </div>
        ))}
      </section>
    </div>
  )
}
