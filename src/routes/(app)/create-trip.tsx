import { createFileRoute } from '@tanstack/react-router'
import { PageHero } from '@/components/pop/PageHero'
import { TripForm } from '@/components/TripsFrom'

export const Route = createFileRoute('/(app)/create-trip')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    // One centred column, narrower than the other pages, so the form is easy
    // to fill in from top to bottom
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHero
        palette="mango"
        pattern="waves"
        patternScale={1.6}
        eyebrow="New trip"
        title="Plan a trip"
        description="Name it, pick dates, bring your people"
      />
      <TripForm />
    </div>
  )
}
