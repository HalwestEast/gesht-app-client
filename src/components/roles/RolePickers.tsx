import { HugeiconsIcon } from '@hugeicons/react'
import { Tick02Icon } from '@hugeicons/core-free-icons'
import { RoleIcon } from './RoleIcon'
import { sortRoles } from './people'
import type { ReactNode } from 'react'
import type { Person } from './people'
import type {
  ResponsibilityType,
  TripResponsibility,
} from '@/hooks/api/Useresponsibilities'
import { ResponsiveModal } from '@/components/ResponsiveModal'
import { TripStrip } from '@/components/trip-hero/TripStrip'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import {
  RESPONSIBILITY_CONFIG,
  getResponsibilitiesByGroup,
} from '@/config/Responsibilityconfig'
import {
  useAssignResponsibility,
  useRemoveResponsibility,
} from '@/hooks/api/Useresponsibilities'
import { cn } from '@/lib/utils'

/*
 * Two ways to hand out roles: pick the roles of one person, or the people of
 * one role. Every tap counts at once, so there's nothing to save at the end.
 */

/** Gives someone a role, or takes it away again (and its note comes back too) */
function RoleToggle({
  tripId,
  person,
  responsibility,
  roles,
  className,
  children,
}: {
  tripId: number
  person: Person
  responsibility: ResponsibilityType
  /** All roles in the trip */
  roles: Array<TripResponsibility>
  className?: string
  children: (isOn: boolean) => ReactNode
}) {
  const { id, name, email, image } = person
  const personRole = {
    tripId,
    person: { id, name, email, image },
    responsibility,
  }
  const add = useAssignResponsibility(personRole)
  const remove = useRemoveResponsibility(personRole)

  const role = roles.find(
    (r) => r.userId === person.id && r.responsibility === responsibility,
  )
  const isOn = role !== undefined

  return (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={() => (role ? remove.mutate(role) : add.mutate())}
      className={cn(
        'cursor-pointer transition outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70 active:duration-75',
        className,
      )}
    >
      {children(isOn)}
    </button>
  )
}

/** All roles as chips, for one person */
export function PersonRolesModal({
  trigger,
  tripId,
  person,
  people,
  roles,
}: {
  trigger: ReactNode
  tripId: number
  person: Person
  people: Array<Person>
  roles: Array<TripResponsibility>
}) {
  return (
    <ResponsiveModal
      trigger={trigger}
      title={person.name}
      description="Choose roles"
      dialogClassName="sm:max-w-[540px]"
      banner={<TripStrip tripId={tripId} />}
      actions={[{ label: 'Done', closes: true }]}
    >
      <div className="space-y-4 pb-2">
        {getResponsibilitiesByGroup().map(({ group, types }) => (
          <section key={group}>
            <h3 className="mb-2 text-[11px] font-extrabold text-ink/60 uppercase">
              {group}
            </h3>
            <div className="flex flex-wrap gap-2">
              {types.map((type) => {
                const others = people.filter(
                  ({ id }) =>
                    id !== person.id &&
                    roles.some(
                      (r) => r.userId === id && r.responsibility === type,
                    ),
                )
                return (
                  <RoleToggle
                    key={type}
                    tripId={tripId}
                    person={person}
                    responsibility={type}
                    roles={roles}
                    className="rounded-full motion-safe:active:scale-95"
                  >
                    {(isOn) => (
                      <span
                        className={cn(
                          'flex h-11 items-center gap-2 rounded-full border-2 ps-1.5 pe-3.5 text-sm font-bold text-ink transition-colors',
                          isOn
                            ? 'border-ink bg-lime-200'
                            : 'border-ink/15 bg-white hover:bg-yellow-100',
                        )}
                      >
                        <span className="relative">
                          <RoleIcon type={type} />
                          {isOn && (
                            <Tick className="absolute -end-1 -bottom-1" />
                          )}
                        </span>
                        {RESPONSIBILITY_CONFIG[type].label}
                        <OthersWithRole people={others} />
                      </span>
                    )}
                  </RoleToggle>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </ResponsiveModal>
  )
}

/** Everyone in the trip, for one role */
export function RolePeopleModal({
  open,
  onOpenChange,
  tripId,
  responsibility,
  people,
  roles,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  tripId: number
  responsibility: ResponsibilityType
  people: Array<Person>
  roles: Array<TripResponsibility>
}) {
  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      title={RESPONSIBILITY_CONFIG[responsibility].label}
      description="Choose people"
      banner={<TripStrip tripId={tripId} />}
      actions={[{ label: 'Done', closes: true }]}
    >
      <ul className="divide-y divide-ink/10">
        {people.map((person) => {
          const otherRoles = sortRoles(roles).filter(
            (r) =>
              r.userId === person.id && r.responsibility !== responsibility,
          )
          return (
            <li key={person.id}>
              <RoleToggle
                tripId={tripId}
                person={person}
                responsibility={responsibility}
                roles={roles}
                className="group/person w-full rounded-xl py-1 text-start"
              >
                {(isOn) => (
                  <span className="flex min-h-13 items-center gap-3 rounded-xl px-1 py-1.5 transition-colors group-hover/person:bg-yellow-100">
                    <PersonAvatar
                      name={person.name}
                      image={person.image}
                      seed={person.id}
                      size="lg"
                    />
                    <span className="flex min-w-0 flex-1 flex-col items-start">
                      <span
                        dir="auto"
                        className="max-w-full truncate text-sm font-bold text-ink"
                      >
                        {person.name}
                      </span>
                      {otherRoles.length > 0 && (
                        <span className="max-w-full truncate text-xs text-ink/60">
                          {otherRoles
                            .map(
                              (r) =>
                                RESPONSIBILITY_CONFIG[r.responsibility].label,
                            )
                            .join(', ')}
                        </span>
                      )}
                    </span>
                    {/* The empty circle says you can choose more than one */}
                    <span className="relative size-6 shrink-0 rounded-full border-2 border-ink/30">
                      {isOn && <Tick className="absolute -inset-0.5 size-6" />}
                    </span>
                  </span>
                )}
              </RoleToggle>
            </li>
          )
        })}
      </ul>
    </ResponsiveModal>
  )
}

/** A green tick for what's on */
function Tick({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'grid size-4 shrink-0 animate-pop-in place-items-center rounded-full border-2 border-ink bg-lime-300 text-ink',
        className,
      )}
    >
      <HugeiconsIcon icon={Tick02Icon} strokeWidth={4} className="size-3/4" />
    </span>
  )
}

/** Small faces of the other people who have a role already */
function OthersWithRole({ people }: { people: Array<Person> }) {
  if (people.length === 0) return null
  return (
    <span className="-me-1.5 flex items-center -space-x-2">
      <span className="sr-only">
        , also {people.map(({ name }) => name).join(', ')}
      </span>
      {people.slice(0, 3).map((person) => (
        <PersonAvatar
          key={person.id}
          name={person.name}
          image={person.image}
          seed={person.id}
          size="sm"
          className="size-6"
        />
      ))}
    </span>
  )
}
