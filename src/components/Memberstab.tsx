import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  Delete02Icon,
  PencilEdit01Icon,
  PlusSignIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons'
import { Rating, Star } from '@smastrom/react-rating'
import type { ItemStyles } from '@smastrom/react-rating'
import type {
  ResponsibilityType,
  TripResponsibility,
} from '@/hooks/api/Useresponsibilities'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import InviteUsersDrawer from '@/components/FollowingDrawer'
import { Sticker } from '@/components/pop/Sticker'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import {
  useAssignResponsibility,
  useGetTripResponsibilities,
  useRemoveResponsibility,
  useUpdateResponsibility,
} from '@/hooks/api/Useresponsibilities'
import {
  RESPONSIBILITY_CONFIG,
  getResponsibilitiesByGroup,
} from '@/config/Responsibilityconfig'
import { cn } from '@/lib/utils'

interface Member {
  id: number
  role: string
  user: {
    id: string
    name: string
    email: string
    image: string | null
  }
  rating?: number | null
  notes?: string | null
}

interface MembersTabProps {
  trip: any
  tripId: string | number
  isTripCreator: boolean
}

const NOTES_PLACEHOLDER: Partial<Record<ResponsibilityType, string>> = {
  driver: 'e.g. Blue Toyota Corolla, seats 5',
  navigator: 'e.g. Will use Google Maps offline',
  housing: 'e.g. Airbnb in Duhok, check-in at 3pm',
  meal_planner: 'e.g. Planning BBQ on Day 1, restaurant on Day 2',
  cooking: 'e.g. Will cook breakfast each morning',
  groceries: 'e.g. Snacks, water, bread, cheese, fruits',
  budget_tracker: 'e.g. Using a shared spreadsheet',
  expense_splitter: 'e.g. Will use Splitwise',
  trip_organizer: 'e.g. Point of contact for all questions',
  itinerary_planner: 'e.g. Day-by-day plan shared on WhatsApp',
  activity_booker: 'e.g. Booking the waterfall hike tickets',
  photographer: 'e.g. Bringing DSLR + drone',
  group_communicator: 'e.g. Managing the WhatsApp group',
  other: 'Add any relevant notes…',
}

/** Rating stars in the pop style: yellow (#facc15) with ink (#18181b) outlines. */
const STAR_STYLES: ItemStyles = {
  itemShapes: Star,
  itemStrokeWidth: 2,
  activeFillColor: '#facc15',
  activeStrokeColor: '#18181b',
  inactiveFillColor: '#ffffff',
  inactiveStrokeColor: '#18181b',
}

/** The round colour badge of a role: its icon on a pale circle of its own colour. */
function RoleIcon({ type }: { type: ResponsibilityType }) {
  const config = RESPONSIBILITY_CONFIG[type]
  return (
    // config.color is a text colour (e.g. text-blue-500): the icon uses it,
    // and bg-current/15 turns the same colour into a pale circle behind it
    <span
      className={cn(
        'grid size-7 shrink-0 place-items-center rounded-full bg-current/15',
        config.color,
      )}
    >
      {/* text-current keeps the colour inside menus, which grey out plain icons */}
      <HugeiconsIcon
        icon={config.icon}
        strokeWidth={2.5}
        className="size-4 text-current"
      />
    </span>
  )
}

function MemberAvatarStack({ members }: { members: Array<Member> }) {
  const visible = members.slice(0, 5)
  const overflow = members.length - visible.length
  return (
    <div className="flex items-center">
      {/* A small overlap: the ink outlines keep the circles apart */}
      <div className="flex -space-x-1.5">
        {visible.map((member) => (
          <PersonAvatar
            key={member.id}
            name={member.user.name}
            image={member.user.image}
            seed={member.user.id}
            size="sm"
          />
        ))}
      </div>
      {overflow > 0 && (
        <span className="ms-2 text-xs font-bold text-ink/70">
          +{overflow} more
        </span>
      )}
    </div>
  )
}

function RemoveResponsibilityDialog({
  open,
  onOpenChange,
  responsibilityLabel,
  memberName,
  onConfirm,
  isLoading,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  responsibilityLabel: string
  memberName: string
  onConfirm: () => void
  isLoading: boolean
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove responsibility?</AlertDialogTitle>
          <AlertDialogDescription>
            This will remove{' '}
            <span className="font-bold text-ink">{responsibilityLabel}</span>{' '}
            from{' '}
            <span dir="auto" className="font-bold text-ink">
              {memberName}
            </span>
            .
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Removing...' : 'Remove'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** One role of a member, shown as a chip. Tapping it opens its notes. */
function ResponsibilityRow({
  responsibility,
  responsibilityId,
  memberName,
  notes,
  tripId,
  canEdit,
  canRemove,
}: {
  responsibility: ResponsibilityType
  responsibilityId: number
  memberName: string
  notes: string | null
  tripId: string | number
  canEdit: boolean
  canRemove: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(notes ?? '')
  const [confirmOpen, setConfirmOpen] = useState(false)

  const config = RESPONSIBILITY_CONFIG[responsibility]
  const removeResponsibility = useRemoveResponsibility(tripId)
  const updateResponsibility = useUpdateResponsibility(tripId)
  const hasNotes = !!notes?.trim()
  const isDirty = draft.trim() !== (notes ?? '').trim()

  const isExpandable = hasNotes || canEdit

  const handleToggle = () => {
    if (editing || !isExpandable) return
    setExpanded((v) => !v)
  }

  const handleStartEdit = () => {
    setDraft(notes ?? '')
    setEditing(true)
  }

  const handleCancelEdit = () => {
    setDraft(notes ?? '')
    setEditing(false)
  }

  const handleSave = () => {
    updateResponsibility.mutate(
      { responsibilityId, notes: draft.trim() || null },
      {
        onSuccess: () => {
          setEditing(false)
          if (!draft.trim()) setExpanded(false)
        },
      },
    )
  }

  const handleConfirmRemove = () => {
    removeResponsibility.mutate(
      { responsibilityId },
      { onSuccess: () => setConfirmOpen(false) },
    )
  }

  const chipClassName = cn(
    'inline-flex h-10 items-center gap-2 rounded-full border-2 border-ink ps-1 pe-3 text-sm font-bold text-ink shadow-pop-sm md:h-9',
    expanded ? 'bg-yellow-200' : 'bg-white',
  )

  const chipContent = (
    <>
      <RoleIcon type={responsibility} />
      {config.label}
      {/* The arrow only shows when the chip can be opened */}
      {isExpandable && (
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={15}
          strokeWidth={2.5}
          className={cn(
            'shrink-0 motion-safe:transition-transform motion-safe:duration-200',
            expanded && 'rotate-180',
          )}
        />
      )}
    </>
  )

  return (
    // An open role takes a whole line, so its notes fit underneath
    <li
      className={cn(
        'flex flex-col items-start gap-2',
        expanded && 'basis-full',
      )}
    >
      {isExpandable ? (
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={expanded}
          className={cn(
            chipClassName,
            'transition-[translate,box-shadow,background-color] outline-none hover:shadow-pop focus-visible:ring-4 focus-visible:ring-sky-300/70 motion-safe:hover:-translate-y-px',
            !expanded && 'hover:bg-yellow-100',
          )}
        >
          {chipContent}
        </button>
      ) : (
        <span className={chipClassName}>{chipContent}</span>
      )}

      {/* Expanded panel: the notes, like a sticky note under the chip */}
      {expanded && (
        <div className="w-full rounded-2xl border-2 border-ink bg-yellow-50 p-3">
          {editing ? (
            <div className="space-y-2.5">
              <Textarea
                autoFocus
                dir="auto"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  NOTES_PLACEHOLDER[responsibility] ?? 'Add any relevant notes…'
                }
                className="min-h-22 resize-none text-sm"
                onKeyDown={(e) => e.stopPropagation()}
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="h-10 flex-1 sm:flex-none"
                  onClick={handleCancelEdit}
                  disabled={updateResponsibility.isPending}
                >
                  Cancel
                </Button>
                <Button
                  className="h-10 flex-1 sm:flex-none"
                  onClick={handleSave}
                  disabled={!isDirty || updateResponsibility.isPending}
                >
                  {updateResponsibility.isPending ? 'Saving…' : 'Save note'}
                </Button>
              </div>
            </div>
          ) : (
            <>
              {hasNotes ? (
                <p
                  dir="auto"
                  className="text-sm leading-relaxed whitespace-pre-wrap text-ink/80"
                >
                  {notes}
                </p>
              ) : (
                <p className="text-sm text-ink/60 italic">No notes yet.</p>
              )}

              {(canEdit || canRemove) && (
                <div className="mt-3 flex gap-2">
                  {canEdit && (
                    <Button
                      variant="outline"
                      className="h-10 flex-1 sm:flex-none"
                      onClick={handleStartEdit}
                    >
                      <HugeiconsIcon
                        icon={PencilEdit01Icon}
                        size={16}
                        strokeWidth={2}
                      />
                      {hasNotes ? 'Edit note' : 'Add note'}
                    </Button>
                  )}
                  {canRemove && (
                    <Button
                      variant="outline"
                      className="h-10 flex-1 text-rose-600 hover:bg-rose-50 sm:flex-none"
                      onClick={() => setConfirmOpen(true)}
                    >
                      <HugeiconsIcon
                        icon={Delete02Icon}
                        size={16}
                        strokeWidth={2}
                      />
                      Remove
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      <RemoveResponsibilityDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        responsibilityLabel={config.label}
        memberName={memberName}
        onConfirm={handleConfirmRemove}
        isLoading={removeResponsibility.isPending}
      />
    </li>
  )
}

/** Dropdown — single step, assigns immediately */
function AssignResponsibilityDropdown({
  tripId,
  memberId,
  existingResponsibilities,
}: {
  tripId: string | number
  memberId: string
  existingResponsibilities: Array<ResponsibilityType>
}) {
  const [open, setOpen] = useState(false)
  const assign = useAssignResponsibility(tripId)
  const groups = getResponsibilitiesByGroup()

  const handleAssign = (key: ResponsibilityType) => {
    assign.mutate(
      { memberId, responsibility: key },
      { onSuccess: () => setOpen(false) },
    )
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-10 shrink-0 rounded-full px-3 text-xs md:h-8"
        >
          <HugeiconsIcon icon={PlusSignIcon} size={12} strokeWidth={2.5} />
          Add role
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="px-2 pb-1 font-black tracking-tight text-ink">
          Assign responsibility
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-ink/10" />
        {groups.map((group, gi) => (
          <div key={group.group}>
            {gi > 0 && <DropdownMenuSeparator className="bg-ink/10" />}
            <DropdownMenuLabel className="px-2 py-1.5 text-[11px] font-extrabold tracking-widest text-ink/60 uppercase">
              {group.group}
            </DropdownMenuLabel>
            {group.items.map(([key, config]) => {
              const alreadyAssigned = existingResponsibilities.includes(key)
              return (
                <DropdownMenuItem
                  key={key}
                  onSelect={() => !alreadyAssigned && handleAssign(key)}
                  disabled={alreadyAssigned || assign.isPending}
                  className="gap-2.5 py-2 font-semibold"
                >
                  <RoleIcon type={key} />
                  <span className="flex-1">{config.label}</span>
                  {alreadyAssigned && (
                    <span className="grid size-5 place-items-center rounded-full border-2 border-ink bg-lime-300">
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        strokeWidth={3}
                        className="size-3 text-ink"
                      />
                      <span className="sr-only">Already assigned</span>
                    </span>
                  )}
                </DropdownMenuItem>
              )
            })}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Full members tab section */
export function MembersTab({ trip, tripId, isTripCreator }: MembersTabProps) {
  const { data: responsibilities = [] } = useGetTripResponsibilities(tripId)

  const responsibilitiesByUser = responsibilities.reduce(
    (acc, r) => {
      if (!acc[r.userId]) acc[r.userId] = []
      acc[r.userId].push(r)
      return acc
    },
    {} as Record<string, Array<TripResponsibility>>,
  )

  return (
    <section className="w-full rounded-3xl border-2 border-ink bg-white p-5 shadow-pop sm:p-6">
      {/* Header: title and count, who's coming, and the invite button */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-black tracking-tight text-ink">
            Members
          </h2>
          <Sticker tilt="none">{trip.members.length}</Sticker>
        </div>
        <div className="flex items-center gap-3">
          <MemberAvatarStack members={trip.members} />
          {isTripCreator && <InviteUsersDrawer trip={trip} tripId={trip.id} />}
        </div>
      </div>

      <ul className="space-y-3">
        {trip.members.map((member: Member) => {
          const memberResponsibilities =
            responsibilitiesByUser[member.user.id] ?? []
          const assignedTypes = memberResponsibilities.map(
            (r) => r.responsibility,
          )
          const isCreator = member.role === 'admin'
          // Only show stars once someone has rated (a rating of 0 means none yet)
          const rating = member.rating ?? 0

          return (
            <li
              key={member.id}
              className="rounded-2xl border-2 border-ink bg-white p-3 shadow-pop-sm"
            >
              {/* Member header row */}
              <div className="flex items-center gap-3">
                <PersonAvatar
                  name={member.user.name}
                  image={member.user.image}
                  seed={member.user.id}
                  size="lg"
                />

                <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <p
                    dir="auto"
                    className="max-w-full truncate text-sm font-bold text-ink"
                  >
                    {member.user.name}
                  </p>
                  {(isCreator || rating > 0) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {isCreator && (
                        <Sticker tone="yellow" tilt="right">
                          Creator
                        </Sticker>
                      )}
                      {rating > 0 && (
                        <Rating
                          style={{ maxWidth: 76 }}
                          value={rating}
                          itemStyles={STAR_STYLES}
                          readOnly
                        />
                      )}
                    </div>
                  )}
                </div>

                {isTripCreator && (
                  <AssignResponsibilityDropdown
                    tripId={tripId}
                    memberId={member.user.id}
                    existingResponsibilities={assignedTypes}
                  />
                )}
              </div>

              {/* Their roles, below a dashed "ticket" line */}
              {memberResponsibilities.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2 border-t-2 border-dashed border-ink/20 pt-3">
                  {memberResponsibilities.map((r) => (
                    <ResponsibilityRow
                      key={r.id}
                      responsibility={r.responsibility}
                      responsibilityId={r.id}
                      memberName={member.user.name}
                      notes={r.notes}
                      tripId={tripId}
                      canEdit={isTripCreator}
                      canRemove={isTripCreator}
                    />
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
