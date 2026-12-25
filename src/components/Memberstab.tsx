import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { Trip } from '@/hooks/api/useGetTrip'
import InviteUsersDrawer from '@/components/FollowingDrawer'
import { Sticker } from '@/components/pop/Sticker'
import { RolesByPerson } from '@/components/roles/RolesByPerson'
import { RolesByRole } from '@/components/roles/RolesByRole'
import { getPeople, sortRoles } from '@/components/roles/people'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getTripResponsibilitiesOptions } from '@/hooks/api/Useresponsibilities'

const VIEWS = [
  { value: 'person', label: 'By person' },
  { value: 'role', label: 'By role' },
]

/** Who's in the trip and who does what, seen by person or by role */
export function MembersTab({
  trip,
  currentUserId,
  isTripCreator,
  canManageRoles,
}: {
  trip: Trip
  currentUserId: string
  isTripCreator: boolean
  canManageRoles: boolean
}) {
  const [chosenView, setView] = useState('person')
  const { data, isError } = useQuery(getTripResponsibilitiesOptions(trip.id))

  const people = getPeople(trip, currentUserId)
  // Roles of people who left the trip can still be there
  const roles =
    data &&
    sortRoles(data).filter((r) => people.some(({ id }) => id === r.userId))

  // Without any role there's nothing to see by role, only something to do
  const hasViews = roles !== undefined && (canManageRoles || roles.length > 0)
  const view = hasViews ? chosenView : 'person'

  const props = { tripId: trip.id, people, roles, canManage: canManageRoles }

  return (
    <section className="w-full rounded-3xl border-2 border-ink bg-white p-5 shadow-pop-sm sm:p-6">
      <div className="mb-4 flex min-h-10 items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-black text-ink">Members</h2>
          <Sticker tilt="none">{people.length}</Sticker>
        </div>
        {isTripCreator && <InviteUsersDrawer trip={trip} tripId={trip.id} />}
      </div>

      {isError && (
        <p className="mb-4 text-sm font-semibold text-rose-700">
          Couldn't load the roles. Reload the page.
        </p>
      )}

      <Tabs value={view} onValueChange={setView} className="gap-4">
        {hasViews && (
          // Lighter than the page's own tabs. 50px, so each tab is 40px tall.
          <TabsList
            aria-label="Show roles"
            indicatorClassName="rounded-full border border-ink/15 bg-yellow-200"
            className="h-12.5 w-full rounded-full border border-ink/15 bg-ink/5 shadow-none sm:w-fit"
          >
            {VIEWS.map(({ value, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="rounded-full sm:px-5 data-[state=active]:text-ink"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        )}
        <TabsContent value="person">
          <RolesByPerson {...props} />
        </TabsContent>
        <TabsContent value="role">
          <RolesByRole {...props} />
        </TabsContent>
      </Tabs>
    </section>
  )
}
