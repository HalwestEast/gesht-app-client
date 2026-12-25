import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PencilEdit01Icon } from '@hugeicons/core-free-icons'
import { RoleIcon } from './RoleIcon'
import { RoleItem } from './RoleItem'
import { RolePeopleModal } from './RolePickers'
import type { RolesViewProps } from './RolesByPerson'
import type { ResponsibilityType } from '@/hooks/api/Useresponsibilities'
import { AnimatedList } from '@/components/motion/AnimatedList'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import { Button } from '@/components/ui/button'
import {
  RESPONSIBILITY_CONFIG,
  RESPONSIBILITY_TYPES,
} from '@/config/Responsibilityconfig'
import { cn } from '@/lib/utils'

/** Every role with the people who have it, then the roles no one has yet */
export function RolesByRole({
  tripId,
  people,
  roles = [],
  canManage,
}: RolesViewProps) {
  // The role you're choosing people for. It stays when the modal closes, so the
  // modal can close with its content still in it.
  const [chosen, setChosen] = useState<ResponsibilityType>()
  const [isChoosing, setIsChoosing] = useState(false)

  const choosePeople = (type: ResponsibilityType) => {
    setChosen(type)
    setIsChoosing(true)
  }

  const isTaken = (type: ResponsibilityType) =>
    roles.some((role) => role.responsibility === type)
  const taken = RESPONSIBILITY_TYPES.filter(isTaken)
  const free = RESPONSIBILITY_TYPES.filter((type) => !isTaken(type))

  return (
    <div>
      <AnimatedList
        frameClassName={cn(taken.length > 0 && '-mt-3')}
        className="divide-y divide-ink/10"
      >
        {taken.map((type) => (
          <li key={type} className="py-3">
            <div className="flex items-center gap-3">
              <RoleIcon type={type} size="lg" />
              <h3 className="min-w-0 flex-1 text-sm font-bold text-ink">
                {RESPONSIBILITY_CONFIG[type].label}
              </h3>
              {canManage && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-10 rounded-full px-3 text-xs md:h-8"
                  onClick={() => choosePeople(type)}
                >
                  <HugeiconsIcon
                    icon={PencilEdit01Icon}
                    strokeWidth={2.5}
                    className="size-3.5"
                  />
                  Edit people
                  <span className="sr-only">
                    : {RESPONSIBILITY_CONFIG[type].label}
                  </span>
                </Button>
              )}
            </div>

            <AnimatedList className="ps-13 pt-1.5">
              {people.map((person) => {
                const role = roles.find(
                  (r) => r.userId === person.id && r.responsibility === type,
                )
                return (
                  role && (
                    <li key={person.id}>
                      <RoleItem
                        role={role}
                        canEditNote={canManage || person.isYou}
                      >
                        <PersonAvatar
                          name={person.name}
                          image={person.image}
                          seed={person.id}
                          size="sm"
                        />
                        <p
                          dir="auto"
                          className="min-w-0 truncate text-sm font-bold text-ink"
                        >
                          {person.name}
                        </p>
                      </RoleItem>
                    </li>
                  )
                )
              })}
            </AnimatedList>
          </li>
        ))}
      </AnimatedList>

      {canManage && free.length > 0 && (
        <div className={cn(taken.length > 0 && 'border-t border-ink/10 pt-4')}>
          <h3 className="mb-2 text-[11px] font-extrabold text-ink/60 uppercase">
            No one yet
          </h3>
          <AnimatedList className="flex flex-wrap gap-2">
            {free.map((type) => (
              <li key={type}>
                <button
                  type="button"
                  onClick={() => choosePeople(type)}
                  className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-dashed border-ink/40 bg-white ps-1 pe-3 text-sm font-bold text-ink transition outline-none hover:bg-yellow-100 focus-visible:ring-4 focus-visible:ring-sky-300/70 active:duration-75 motion-safe:active:scale-95"
                >
                  <RoleIcon type={type} />
                  {RESPONSIBILITY_CONFIG[type].label}
                </button>
              </li>
            ))}
          </AnimatedList>
        </div>
      )}

      {chosen && (
        <RolePeopleModal
          open={isChoosing}
          onOpenChange={setIsChoosing}
          tripId={tripId}
          responsibility={chosen}
          people={people}
          roles={roles}
        />
      )}
    </div>
  )
}
