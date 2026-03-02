import { Skeleton } from '@/components/ui/skeleton'

export function TripDetailsSkeleton() {
  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex justify-between">
        <Skeleton className="h-9 w-9 rounded-full" />
        <Skeleton className="h-9 w-9 rounded-full" />
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-dashed bg-muted/20 p-6 md:p-12">
        <div className="space-y-6">
          {/* Badges Row */}
          <div className="flex justify-between items-start">
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="h-7 w-32 rounded-full" />
          </div>

          {/* Title */}
          <div className="space-y-3">
            <Skeleton className="h-10 w-3/4 rounded-md" />
            <Skeleton className="h-10 w-1/2 rounded-md" />
          </div>

          {/* Meta Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-full" />
              <Skeleton className="h-5 w-48" />
            </div>

            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-full" />
              <Skeleton className="h-5 w-40" />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2 max-w-3xl">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
          </div>

          {/* Tags */}
          <div className="flex gap-2 flex-wrap pt-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </div>
      </section>

      {/* Members Section */}
      <section className="w-full rounded-2xl border border-dashed bg-background p-6 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-10" />
          </div>
          <Skeleton className="h-9 w-9 rounded-full" />
        </div>

        {/* Member List */}
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-lg border border-dashed p-3"
            >
              <div className="flex items-center gap-3 w-full">
                <Skeleton className="h-9 w-9 rounded-full" />
                <Skeleton className="h-4 w-40" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </section>

      {/* Comments Section Placeholder */}
      <section className="space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </section>
    </div>
  )
}
