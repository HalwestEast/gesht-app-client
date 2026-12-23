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
      <div className="space-y-8 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
        <div className="grid gap-3 md:contents">
          <TripCardSkeleton wide />
        </div>

        <div className="grid gap-3 md:contents">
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
  return (
    <div className="w-full rounded-2xl border border-border bg-background p-5">
      <div className="flex justify-between items-start gap-4">
        <div className="min-w-0 space-y-1.5 flex-1">
          <Skeleton
            className={`h-5 ${wide ? 'w-2/3' : narrow ? 'w-1/3' : 'w-1/2'}`}
          />
          <div className="flex items-center gap-1.5">
            <Skeleton className="h-3 w-3 rounded-full" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        </div>
        <Skeleton className="h-6 w-16 rounded-md shrink-0" />
      </div>

      <Skeleton className="mt-3 h-3.5 w-3/4" />

      <div className="flex items-center justify-between mt-4 pt-3.5 border-t border-border">
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-3 w-3 rounded-full" />
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3 w-3 rounded-full" />
          <Skeleton className="h-3.5 w-20" />
        </div>

        <div className="flex -space-x-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton
              key={i}
              className="w-6 h-6 rounded-full border-2 border-background"
            />
          ))}
        </div>
      </div>
    </div>
  )
}
