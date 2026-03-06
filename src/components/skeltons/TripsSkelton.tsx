import { Skeleton } from '@/components/ui/skeleton'

export default function TripsSkeleton() {
  const items = Array.from({ length: 3 })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 w-full">
        {items.map((_, index) => (
          <div
            key={index}
            className="w-full rounded-2xl border border-border bg-background p-5"
          >
            {/* Header: Title + Status Badge */}
            <div className="flex justify-between items-start gap-4">
              <div className="min-w-0 space-y-1 flex-1">
                <Skeleton className="h-5 w-2/5" />
                <Skeleton className="h-4 w-1/3" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full shrink-0" />
            </div>

            {/* Description */}
            <div className="mt-3 space-y-1.5">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-4/5" />
            </div>

            {/* Footer: Days + Avatars */}
            <div className="flex justify-between items-center mt-4">
              <Skeleton className="h-3 w-24" />
              <div className="flex -space-x-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton
                    key={i}
                    className="w-8 h-8 rounded-full border-2 border-background"
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
