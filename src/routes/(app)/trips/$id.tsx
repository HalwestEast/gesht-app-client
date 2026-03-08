import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Rating } from '@smastrom/react-rating'
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  Calendar02Icon,
  CalendarCheckOut02Icon,
  Clock01Icon,
  Message01Icon,
  PinLocation02Icon,
  PlusSignIcon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { MoreVertical } from 'lucide-react'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { HugeiconsIcon } from '@hugeicons/react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useGetTripByIdQueryOptions } from '@/hooks/api/useGetTrip'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import '@smastrom/react-rating/style.css'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import InviteUsersDrawer from '@/components/FollowingDrawer'
import { Tags } from '@/components/Tags'
import { EditTripDetails } from '@/components/EditTripDetails'
import CommentsSection from '@/components/CommentsSection'

import { daysUntilStart } from '@/utils/daysUntilStart'
import { getTripTagsQueryOptions } from '@/hooks/api/getTagsQueryOptions'

import { useAddTripToDiary } from '@/hooks/api/useAddTripToDiary'
import { useLeaveTrip } from '@/hooks/api/useLeaveTrip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
import { useDeleteDiaryEntry } from '@/hooks/api/useDeleteDiaryEntry'
import { TripDetailsSkeleton } from '@/components/skeltons/TripDetailsSkelton'
import { TripImages } from '@/components/TripImages'

export const Route = createFileRoute('/(app)/trips/$id')({
  component: RouteComponent,
  pendingComponent: () => <TripDetailsSkeleton />,
})

function StatusIndicator({ status }: { status: string }) {
  const config: Record<
    string,
    {
      dot: string
      bg: string
      text: string
      pulse: boolean
      label: string
      icon?: boolean
    }
  > = {
    ongoing: {
      dot: 'bg-emerald-500',
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      pulse: true,
      label: 'Ongoing',
      icon: false,
    },
    planning: {
      dot: 'bg-amber-400',
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      pulse: false,
      label: 'Planning',
      icon: false,
    },
    completed: {
      dot: 'bg-violet-500',
      bg: 'bg-violet-50',
      text: 'text-violet-700',
      pulse: false,
      label: 'Completed',
      icon: true,
    },
    cancelled: {
      dot: 'bg-red-400',
      bg: 'bg-red-50',
      text: 'text-red-700',
      pulse: false,
      label: 'Cancelled',
      icon: false,
    },
  }

  const c = config[status] ?? config.planning

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${c.bg} ${c.text}`}
    >
      {c.icon ? (
        <svg className="h-3 w-3 shrink-0" viewBox="0 0 12 12" fill="none">
          <circle cx="6" cy="6" r="6" className="fill-violet-500" />
          <path
            d="M3.5 6l1.8 1.8 3.2-3.2"
            stroke="white"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <span className="relative flex h-2 w-2 shrink-0">
          {c.pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full ${c.dot} opacity-60`}
            />
          )}
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${c.dot}`}
          />
        </span>
      )}
      {c.label}
    </div>
  )
}
function MemberAvatarStack({ members }: { members: Array<any> }) {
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
            <AvatarImage src={member.user.image} />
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

function RouteComponent() {
  const { id } = Route.useParams()
  const { data: trip, error } = useSuspenseQuery(useGetTripByIdQueryOptions(id))
  const router = useRouter()
  const navigate = useNavigate()

  const leaveTrip = useLeaveTrip()

  function handleLeaveTrip() {
    leaveTrip.mutate({ tripId: Number(id) })
    navigate({ to: '/' })
  }

  const addToDiaryMutation = useAddTripToDiary()
  const [showDiaryDialog, setShowDiaryDialog] = useState(false)

  const handleAddToDiary = (rating: number, notes?: string) => {
    if (addToDiaryMutation.isPending) return
    addToDiaryMutation.mutate({ tripId: Number(trip.id), rating, notes })
    toast.success('Added to diary')
    setShowDiaryDialog(false)
  }

  const { data: tags } = useQuery(getTripTagsQueryOptions(String(id)))

  const { auth } = Route.useRouteContext()
  const userId = auth.session?.user.id
  const isTripCreator = String(userId) === String(trip.createdBy)
  const isMember = trip.members.some(
    (member) => String(member.user.id) === String(userId),
  )
  const isInDiary = trip.isInDiary
  const removeFromDiary = useDeleteDiaryEntry()
  const days = daysUntilStart(trip.startDate)

  const handleBack = () => {
    if (router.history.canGoBack()) {
      router.history.back()
    } else {
      navigate({ to: '/' })
    }
  }

  const handleRemoveFromDiary = () => {
    if (!trip.diaryId) return
    removeFromDiary.mutate(
      { diaryId: trip.diaryId, tripId: trip.id },
      { onSuccess: () => router.navigate({ to: '/' }) },
    )
  }

  if (error) return <div className="p-6 text-red-500">Error loading trip</div>

  return (
    <div className="space-y-4">
      {/* Top nav */}
      <div className="flex justify-between items-center">
        <button
          onClick={handleBack}
          className="border-2 border-transparent hover:border-accent rounded-full p-1 focus:outline-none"
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} />
        </button>
        {isTripCreator && !isInDiary && (
          <EditTripDetails trip={trip} tags={tags || []} />
        )}
        {(!isTripCreator || isInDiary) && (
          <TripMenu
            onLeaveTrip={
              !isTripCreator && !isInDiary ? handleLeaveTrip : undefined
            }
            onRemoveFromDiary={isInDiary ? handleRemoveFromDiary : undefined}
            isLoading={leaveTrip.isPending || removeFromDiary.isPending}
          />
        )}
      </div>

      {/* Hero section */}
      <section className="rounded-3xl border bg-white p-6 md:p-10 space-y-5">
        {/* Top row: status + actions */}
        <div className="flex items-center justify-between">
          <StatusIndicator status={trip.status} />
          <div className="flex items-center gap-2">
            {days !== null && days !== 0 && (
              <Badge
                variant="outline"
                className="px-3 py-1 font-medium text-xs"
              >
                Starts in{' '}
                <span className="font-bold text-foreground ml-1">{days}d</span>
              </Badge>
            )}
            {trip.status === 'completed' && !trip.isInDiary && (
              <button
                onClick={() => setShowDiaryDialog(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-950 text-white hover:bg-zinc-800 transition-colors"
              >
                <HugeiconsIcon
                  icon={PlusSignIcon}
                  size={11}
                  strokeWidth={2.5}
                />
                Add to diary
              </button>
            )}
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-balance">
          {trip.title}
        </h1>

        {/* Tags inline */}
        {tags && tags.length > 0 && (
          <div className="-mt-1">
            <Tags tags={tags} />
          </div>
        )}

        {/* Description as quote block */}
        {trip.description && (
          <div className="border-l-2 border-zinc-200 pl-4">
            <p className="text-base leading-relaxed text-zinc-500">
              {trip.description}
            </p>
          </div>
        )}

        {/* Destination */}
        {trip.destination && (
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-zinc-50 border border-zinc-200">
              <HugeiconsIcon
                icon={PinLocation02Icon}
                size={15}
                strokeWidth={2}
              />
            </div>
            <span className="text-sm font-medium text-zinc-700">
              {trip.destination}
            </span>
          </div>
        )}

        {/* Dates */}
        {trip.startDate && (
          <div className="flex flex-col gap-3">
            <div className="inline-flex items-end gap-2 flex-wrap">
              {/* Start */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium uppercase tracking-widest text-zinc-400 pl-1">
                  Start
                </span>
                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:bg-zinc-50 transition-colors">
                  <HugeiconsIcon
                    icon={Calendar02Icon}
                    size={15}
                    strokeWidth={2}
                    className="text-zinc-400 shrink-0"
                  />
                  <div className="flex items-baseline gap-1">
                    <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wide">
                      {new Date(trip.startDate).toLocaleDateString('en-US', {
                        month: 'short',
                      })}
                    </span>
                    <span className="text-sm font-semibold text-zinc-800">
                      {new Date(trip.startDate).getDate()}
                    </span>
                    <span className="text-[11px] font-medium text-zinc-400">
                      {new Date(trip.startDate).getFullYear()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pb-[9px]">
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  size={13}
                  strokeWidth={2}
                  className="text-zinc-300"
                />
              </div>

              {/* End */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium uppercase tracking-widest text-zinc-400 pl-1">
                  End
                </span>
                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:bg-zinc-50 transition-colors">
                  <HugeiconsIcon
                    icon={CalendarCheckOut02Icon}
                    size={15}
                    strokeWidth={2}
                    className="text-zinc-400 shrink-0"
                  />
                  {trip.endDate ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wide">
                        {new Date(trip.endDate).toLocaleDateString('en-US', {
                          month: 'short',
                        })}
                      </span>
                      <span className="text-sm font-semibold text-zinc-800">
                        {new Date(trip.endDate).getDate()}
                      </span>
                      <span className="text-[11px] font-medium text-zinc-400">
                        {new Date(trip.endDate).getFullYear()}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm font-medium text-zinc-400">
                      TBD
                    </span>
                  )}
                </div>
              </div>

              {/* Duration */}
              {trip.endDate && (
                <>
                  <div className="pb-[9px] opacity-0">
                    <HugeiconsIcon
                      icon={ArrowRight02Icon}
                      size={13}
                      strokeWidth={2}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-medium uppercase tracking-widest text-zinc-400 pl-1">
                      Duration
                    </span>
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                      <HugeiconsIcon
                        icon={Clock01Icon}
                        size={15}
                        strokeWidth={2}
                        className="text-zinc-400 shrink-0"
                      />
                      <span className="text-sm font-semibold text-zinc-800">
                        {Math.max(
                          1,
                          Math.round(
                            (new Date(trip.endDate).getTime() -
                              new Date(trip.startDate).getTime()) /
                              (1000 * 60 * 60 * 24),
                          ) + 1,
                        )}
                        d
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Images */}
      <TripImages
        tripId={String(trip.id)}
        images={trip.images}
        isMember={isMember || isTripCreator}
        isTripCreator={isTripCreator}
      />

      {/* Members + Comments tabs */}
      <Tabs defaultValue="members">
        <TabsList className="w-full">
          <TabsTrigger
            value="members"
            className="flex-1 flex items-center gap-2"
          >
            <HugeiconsIcon icon={UserGroupIcon} size={15} strokeWidth={2} />
            Members
            <span className="text-xs text-muted-foreground">
              ({trip.members.length})
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="comments"
            className="flex-1 flex items-center gap-2"
          >
            <HugeiconsIcon icon={Message01Icon} size={15} strokeWidth={2} />
            Comments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <section className="w-full rounded-2xl border bg-background p-6">
            {/* Avatar stack header */}
            <div className="flex items-center justify-between mb-5">
              <MemberAvatarStack members={trip.members} />
              {isTripCreator && (
                <InviteUsersDrawer trip={trip} tripId={trip.id} />
              )}
            </div>

            <div className="space-y-2">
              {trip.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={member.user.image} />
                      <AvatarFallback className="text-xs">
                        {member.user.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-medium truncate">
                      {member.user.name}
                    </p>
                    {member.rating && (
                      <Rating
                        style={{ maxWidth: 80 }}
                        value={member.rating}
                        readOnly
                      />
                    )}
                  </div>
                  {member.role === 'admin' && (
                    <Badge variant="outline" className="text-xs capitalize">
                      Creator
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </section>
        </TabsContent>

        <TabsContent value="comments">
          <section className="w-full rounded-2xl border bg-background p-6">
            <CommentsSection
              currentUserId={String(userId)}
              tripId={Number(id)}
            />
          </section>
        </TabsContent>
      </Tabs>

      <AddToDiaryDialog
        open={showDiaryDialog}
        onOpenChange={setShowDiaryDialog}
        onSubmit={handleAddToDiary}
        isLoading={addToDiaryMutation.isPending}
      />
    </div>
  )
}

/** TripMenu */
interface TripMenuProps {
  onLeaveTrip?: () => void
  onRemoveFromDiary?: () => void
  isLoading?: boolean
}

export function TripMenu({
  onLeaveTrip,
  onRemoveFromDiary,
  isLoading,
}: TripMenuProps) {
  const [confirmDialog, setConfirmDialog] = useState<'leave' | 'diary' | null>(
    null,
  )

  const handleConfirm = () => {
    if (confirmDialog === 'leave') onLeaveTrip?.()
    if (confirmDialog === 'diary') onRemoveFromDiary?.()
    setConfirmDialog(null)
  }

  const dialogCopy =
    confirmDialog === 'diary'
      ? {
          title: 'Remove from Diary?',
          description:
            'This trip will be removed from your diary and you will lose access to it.',
          action: isLoading ? 'Removing...' : 'Remove',
        }
      : {
          title: 'Leave Trip?',
          description:
            'Are you sure you want to leave this trip? You will no longer have access to trip details and updates.',
          action: isLoading ? 'Leaving...' : 'Leave Trip',
        }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="rounded-full" size="icon">
            <MoreVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {onLeaveTrip && (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={() => setConfirmDialog('leave')}
            >
              Leave Trip
            </DropdownMenuItem>
          )}
          {onRemoveFromDiary && (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={() => setConfirmDialog('diary')}
            >
              Remove from Diary
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={!!confirmDialog}
        onOpenChange={(open) => !open && setConfirmDialog(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogCopy.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {dialogCopy.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirm}
              disabled={isLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {dialogCopy.action}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

/** AddToDiaryDialog */
interface AddToDiaryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (rating: number, notes?: string) => void
  isLoading?: boolean
}

export function AddToDiaryDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
}: AddToDiaryDialogProps) {
  const [rating, setRating] = useState(0)
  const [notes, setNotes] = useState('')

  const handleSubmit = () => {
    onSubmit(rating, notes)
    setRating(0)
    setNotes('')
  }

  const handleCancel = () => {
    setRating(0)
    setNotes('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add to Diary</DialogTitle>
          <DialogDescription>Rate your trip experience</DialogDescription>
        </DialogHeader>
        <div className="flex justify-center py-6">
          <Rating
            value={rating}
            onChange={setRating}
            style={{ maxWidth: 200 }}
          />
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || rating === 0}>
            {isLoading ? 'Adding...' : 'Add to Diary'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
