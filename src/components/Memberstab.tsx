import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  Delete02Icon,
  Note01Icon,
  PencilEdit01Icon,
  PlusSignIcon,
} from '@hugeicons/core-free-icons'
import { Rating } from '@smastrom/react-rating'
import type {
  ResponsibilityType,
  TripResponsibility,
} from '@/hooks/api/Useresponsibilities'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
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

function MemberAvatarStack({ members }: { members: Array<Member> }) {
  const visible = members.slice(0, 5)
  const overflow = members.length - visible.length
  return (
    <div className="flex items-center">
      <div className="flex -space-x-2">
        {visible.map((member) => (
          <Avatar
            key={member.id}
            className="h-7 w-7 border-2 border-background"
          >
            <AvatarImage src={member.user.image ?? undefined} />
            <AvatarFallback className="text-[10px]">
              {member.user.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        ))}
      </div>
      {overflow > 0 && (
        <span className="ml-2 text-xs font-medium text-zinc-400">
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
            <span className="font-medium text-foreground">
              {responsibilityLabel}
            </span>{' '}
            from{' '}
            <span className="font-medium text-foreground">{memberName}</span>.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isLoading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isLoading ? 'Removing...' : 'Remove'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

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

  return (
    <>
      <div
        className={`rounded-xl border overflow-hidden transition-colors
          ${expanded ? 'border-zinc-300 bg-white shadow-sm' : 'border-zinc-200 bg-zinc-50'}`}
      >
        <div
          onClick={handleToggle}
          role={isExpandable ? 'button' : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2.5 text-left ${isExpandable ? 'cursor-pointer' : 'cursor-default'}`}
        >
          {/* Icon tile */}
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-white border border-zinc-200 shrink-0 shadow-sm">
            <HugeiconsIcon
              icon={config.icon}
              size={16}
              strokeWidth={2.5}
              className={config.color}
            />
          </span>

          {/* Label */}
          <span className="flex-1 text-sm font-medium text-zinc-700">
            {config.label}
          </span>

          {/* Chevron — only shown when row is expandable */}
          {isExpandable && (
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              size={15}
              strokeWidth={2}
              className={`text-zinc-400 transition-transform duration-200 shrink-0
                ${expanded ? 'rotate-180' : ''}`}
            />
          )}
        </div>

        {/* ── Expanded panel ── */}
        {expanded && (
          <div className="px-3 pb-3 space-y-3">
            <div className="h-px bg-zinc-100" />

            {editing ? (
              /* Edit mode */
              <div className="space-y-2.5">
                <Textarea
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={
                    NOTES_PLACEHOLDER[responsibility] ??
                    'Add any relevant notes…'
                  }
                  className="text-sm resize-none min-h-[88px] bg-zinc-50 placeholder:text-zinc-400"
                  onKeyDown={(e) => e.stopPropagation()}
                />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 h-11 text-sm font-medium"
                    onClick={handleCancelEdit}
                    disabled={updateResponsibility.isPending}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1 h-11 text-sm font-medium"
                    onClick={handleSave}
                    disabled={!isDirty || updateResponsibility.isPending}
                  >
                    {updateResponsibility.isPending ? 'Saving…' : 'Save note'}
                  </Button>
                </div>
              </div>
            ) : (
              /* View mode */
              <>
                {/* Note content */}
                <div className="min-h-8">
                  {hasNotes ? (
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      {notes}
                    </p>
                  ) : (
                    <p className="text-sm text-zinc-400 italic">
                      No notes yet.
                    </p>
                  )}
                </div>

                {/* Action buttons — tall, easy to tap, clearly separated */}
                {(canEdit || canRemove) && (
                  <div className="flex gap-2 pt-1">
                    {canEdit && (
                      <button
                        onClick={handleStartEdit}
                        className="flex-1 flex items-center justify-center gap-2
                          h-11 rounded-xl border border-zinc-200 bg-zinc-50
                          active:bg-zinc-200 text-sm font-medium text-zinc-600
                          transition-colors"
                      >
                        <HugeiconsIcon
                          icon={PencilEdit01Icon}
                          size={16}
                          strokeWidth={2}
                        />
                        {hasNotes ? 'Edit note' : 'Add note'}
                      </button>
                    )}
                    {canRemove && (
                      <button
                        onClick={() => setConfirmOpen(true)}
                        className="flex-1 flex items-center justify-center gap-2
                          h-11 rounded-xl border border-red-100 bg-red-50
                          active:bg-red-200 text-sm font-medium text-red-500
                          transition-colors"
                      >
                        <HugeiconsIcon
                          icon={Delete02Icon}
                          size={16}
                          strokeWidth={2}
                        />
                        Remove
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <RemoveResponsibilityDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        responsibilityLabel={config.label}
        memberName={memberName}
        onConfirm={handleConfirmRemove}
        isLoading={removeResponsibility.isPending}
      />
    </>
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
          className="h-7 px-2.5 gap-1.5 rounded-full text-xs font-medium
            text-zinc-500 border-dashed border-zinc-300
            hover:border-zinc-500 hover:text-zinc-800 hover:bg-zinc-50
            shrink-0 transition-colors"
        >
          <HugeiconsIcon icon={PlusSignIcon} size={12} strokeWidth={2.5} />
          Add role
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="text-xs font-semibold text-zinc-600 px-2 pb-1">
          Assign responsibility
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {groups.map((group, gi) => (
          <div key={group.group}>
            {gi > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-zinc-400 px-2 py-1.5">
              {group.group}
            </DropdownMenuLabel>
            {group.items.map(([key, config]) => {
              const alreadyAssigned = existingResponsibilities.includes(key)
              return (
                <DropdownMenuItem
                  key={key}
                  onSelect={() => !alreadyAssigned && handleAssign(key)}
                  disabled={alreadyAssigned || assign.isPending}
                  className="flex items-center gap-2.5 py-2 text-sm"
                >
                  <span className="flex items-center justify-center w-6 h-6 rounded-md bg-zinc-100 shrink-0">
                    <HugeiconsIcon
                      icon={config.icon}
                      size={14}
                      strokeWidth={2}
                      className={config.color}
                    />
                  </span>
                  <span className="flex-1">{config.label}</span>
                  {alreadyAssigned && (
                    <span className="text-[10px] text-zinc-400 bg-zinc-100 px-1.5 py-0.5 rounded-full">
                      ✓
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
    <section className="w-full rounded-2xl border bg-background p-4 sm:p-6">
      <div className="flex items-center justify-between mb-5">
        <MemberAvatarStack members={trip.members} />
        {isTripCreator && <InviteUsersDrawer trip={trip} tripId={trip.id} />}
      </div>

      <div className="space-y-3">
        {trip.members.map((member: Member) => {
          const memberResponsibilities =
            responsibilitiesByUser[member.user.id] ?? []
          const assignedTypes = memberResponsibilities.map(
            (r) => r.responsibility,
          )

          return (
            <div key={member.id} className="rounded-xl border p-3 space-y-3">
              {/* Member header row */}
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9 shrink-0">
                  <AvatarImage src={member.user.image ?? undefined} />
                  <AvatarFallback className="text-xs">
                    {member.user.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium truncate">
                      {member.user.name}
                    </p>
                    {member.rating && (
                      <Rating
                        style={{ maxWidth: 70 }}
                        value={member.rating}
                        readOnly
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  {member.role === 'admin' && (
                    <Badge
                      variant="outline"
                      className="text-xs capitalize hidden sm:inline-flex"
                    >
                      Creator
                    </Badge>
                  )}
                  {isTripCreator && (
                    <AssignResponsibilityDropdown
                      tripId={tripId}
                      memberId={member.user.id}
                      existingResponsibilities={assignedTypes}
                    />
                  )}
                </div>
              </div>

              {memberResponsibilities.length > 0 && (
                <div className="space-y-1.5">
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
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
