import { createFileRoute } from '@tanstack/react-router'
import { TripForm } from '@/components/TripsFrom'

export const Route = createFileRoute('/(app)/create-trip')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      <TripForm />
    </div>
  )
}
