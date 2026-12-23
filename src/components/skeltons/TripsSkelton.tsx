import { Skeleton } from '@/components/ui/skeleton'

export default function TripsSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-1.5 flex-wrap">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton
            key={i}
            className={`h-7 rounded-full ${i === 0 ? 'w-10' : i === 1 ? 'w-16' : i === 2 ? 'w-20' : 'w-24'}`}
          />
        ))}
      </div>

      {/* Same layout as the real trip list in routes/(app)/index.tsx */}
      <div className="space-y-8 md:grid md:grid-cols-2 md:gap-5 md:space-y-0">
        <div className="grid gap-5 md:contents">
          <TripCardSkeleton wide />
        </div>

        <div className="grid gap-5 md:contents">
          <TripCardSkeleton />
          <TripCardSkeleton narrow />
        </div>
      </div>
    </div>
  )
}

function TripCardSkeleton({
  wide,
  narrow,
}: {
  wide?: boolean
  narrow?: boolean
}) {
  // Same shape as components/TripCard.tsx: cover, title block, ticket stub
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-3xl border-2 border-zinc-200 bg-background">
      {/* Cover: sticker + countdown */}
      <div className="flex h-36 flex-col justify-between bg-muted/60 p-4">
        <Skeleton className="h-5 w-20 rounded-full bg-zinc-200" />
        <div className="space-y-1.5">
          <Skeleton className="h-9 w-14 bg-zinc-200" />
          <Skeleton className="h-3 w-20 bg-zinc-200" />
        </div>
      </div>

      {/* Title, place, description */}
      <div className="space-y-2 border-t-2 border-zinc-200 p-5">
        <Skeleton
          className={`h-6 ${wide ? 'w-2/3' : narrow ? 'w-1/3' : 'w-1/2'}`}
        />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-3.5 w-3/4" />
      </div>

      {/* Ticket stub: dates + avatars */}
      <div className="mx-5 border-t-2 border-dashed border-zinc-200" />
      <div className="flex items-center justify-between px-5 py-3.5">
        <Skeleton className="h-3.5 w-28" />
        <div className="flex -space-x-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton
              key={i}
              className="size-7 rounded-full border-2 border-background"
            />
          ))}
        </div>
      </div>
    </div>
  )
}
