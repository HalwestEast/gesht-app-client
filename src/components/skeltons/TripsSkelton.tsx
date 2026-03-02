import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export default function TripsSkeleton() {
  const items = Array.from({ length: 5 })

  return (
    <div className="space-y-4 w-full max-w-md mx-auto p-4">
      {items.map((_, index) => (
        <Card key={index} className="">
          <CardContent className="flex items-center justify-between p-4">
            {/* Trip Name Skeleton */}
            <Skeleton className="h-5 w-40 " />

            {/* Badge Skeleton */}
            <Skeleton className="h-6 w-16 rounded-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
