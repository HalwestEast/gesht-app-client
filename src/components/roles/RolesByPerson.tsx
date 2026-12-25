import { HugeiconsIcon } from '@hugeicons/react'
import { PencilEdit01Icon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { Rating, Star } from '@smastrom/react-rating'
import { RoleIcon } from './RoleIcon'
import { RoleItem } from './RoleItem'
import { PersonRolesModal } from './RolePickers'
import type { ItemStyles } from '@smastrom/react-rating'
import type { Person } from './people'
import type { TripResponsibility } from '@/hooks/api/Useresponsibilities'
import { AnimatedList } from '@/components/motion/AnimatedList'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import { Button } from '@/components/ui/button'
import { RESPONSIBILITY_CONFIG } from '@/config/Responsibilityconfig'
import { cn } from '@/lib/utils'

/** Rating stars in the pop style: yellow (#facc15) with ink (#18181b) outlines. */
const STAR_STYLES: ItemStyles = {
  itemShapes: Star,
  itemStrokeWidth: 2,
  activeFillColor: '#facc15',
  activeStrokeColor: '#18181b',
  inactiveFillColor: '#ffffff',
  inactiveStrokeColor: '#18181b',
}

const CHIP =
  'rounded-full border border-ink/15 px-2 py-0.5 text-[11px] font-bold text-ink'

export interface RolesViewProps {
  tripId: number
  people: Array<Person>
  /** Everyone's roles, in order. Undefined while they load. */
  roles: Array<TripResponsibility> | undefined
  /** Whether you can hand out roles, and change everyone's notes */
  canManage: boolean
}

/** Everyone in the trip, each with their roles */
export function RolesByPerson({
  tripId,
  people,
  roles,
  canManage,
}: RolesViewProps) {
  return (
    <AnimatedList frameClassName="-my-3" className="divide-y divide-ink/10">
      {people.map((person) => {
        const theirRoles = roles?.filter((r) => r.userId === person.id) ?? []

        return (
          <li key={person.id} className="py-3">
            <div className="flex items-center gap-3">
              <PersonAvatar
                name={person.name}
                image={person.image}
                seed={person.id}
                size="lg"
              />

              <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                <p
                  dir="auto"
                  className="max-w-full truncate text-sm font-bold text-ink"
                >
                  {person.name}
                </p>
                {(person.isCreator || person.isYou || person.rating > 0) && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {person.isCreator && (
                      <span className={cn(CHIP, 'bg-yellow-100')}>Creator</span>
                    )}
                    {person.isYou && (
                      <span className={cn(CHIP, 'bg-white')}>You</span>
                    )}
                    {/* Only once they've rated the trip */}
                    {person.rating > 0 && (
                      <Rating
                        style={{ maxWidth: 76 }}
                        value={person.rating}
                        itemStyles={STAR_STYLES}
                        readOnly
                      />
                    )}
                  </div>
                )}
              </div>

              {canManage && roles && (
                <PersonRolesModal
                  tripId={tripId}
                  person={person}
                  people={people}
                  roles={roles}
                  trigger={
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-10 rounded-full px-3 text-xs md:h-8"
                    >
                      <HugeiconsIcon
                        icon={
                          theirRoles.length > 0
                            ? PencilEdit01Icon
                            : PlusSignIcon
                        }
                        strokeWidth={2.5}
                        className="size-3.5"
                      />
                      {theirRoles.length > 0 ? 'Edit roles' : 'Add role'}
                      <span className="sr-only">: {person.name}</span>
                    </Button>
                  }
                />
              )}
            </div>

            {/* Lined up under the name (ps-13 = avatar + gap) */}
            <AnimatedList
              className={cn('ps-13', theirRoles.length > 0 && 'pt-1.5')}
            >
              {theirRoles.map((role) => (
                <li key={role.responsibility}>
                  <RoleItem role={role} canEditNote={canManage || person.isYou}>
                    <RoleIcon type={role.responsibility} />
                    <p className="text-sm font-bold text-ink">
                      {RESPONSIBILITY_CONFIG[role.responsibility].label}
                    </p>
                  </RoleItem>
                </li>
              ))}
            </AnimatedList>
          </li>
        )
      })}
    </AnimatedList>
  )
}
