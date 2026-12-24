import { createFileRoute } from '@tanstack/react-router'
import { PageHero } from '@/components/pop/PageHero'
import { UsersList } from '@/components/UsersList'

export const Route = createFileRoute('/(app)/search')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* pb-6 adds room at the bottom of the hero: UsersList pulls the search
          box up over that edge, so it looks stuck onto the hero */}
      <PageHero
        palette="lagoon"
        pattern="rings"
        patternScale={1.5}
        eyebrow="People"
        title="Find people"
        description="Search by name or username"
        className="pb-6"
      />
      <UsersList />
    </div>
  )
}
