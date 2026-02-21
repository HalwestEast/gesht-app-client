import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { IoIosArrowRoundBack, IoMdPin } from 'react-icons/io'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useTrip } from '@/hooks/api/useGetTrip'
import { Button } from '@/components/ui/button'
import { useDeleteTrip } from '@/hooks/api/useDeleteTrip'

import { useState } from 'react'
import { Rating } from '@smastrom/react-rating'
import '@smastrom/react-rating/style.css'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import InviteUsersDrawer from '@/components/FollowingDrawer'
import { Tags } from '@/components/Tags'
import { PenIcon, PlusIcon, Star } from 'lucide-react'
import { EditTripDetails } from '@/components/EditTripDetails'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  Calendar02Icon,
  LinkBackwardIcon,
  PinLocation02Icon,
  CrownIcon,
  UserIcon,
  PlusSignIcon,
  LocationOffline03Icon,
} from '@hugeicons/core-free-icons'
import CommentsSection from '@/components/CommentsSection'
import { useQuery } from '@tanstack/react-query'
import { getTripCommentsQueryOptions } from '@/hooks/api/commentsQueryOptions'
import { daysUntilStart } from '@/utils/daysUntilStart'
import { getTripTagsQueryOptions } from '@/hooks/api/getTagsQueryOptions'
import { EditTags } from '@/components/EditTags'
import { useAddTripToDiary } from '@/hooks/api/useAddTripToDiary'
import { useLeaveTrip } from '@/hooks/api/useLeaveTrip'
import { MoreVertical } from 'lucide-react'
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

export const Route = createFileRoute('/(app)/trips/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()
  const { data: trip, isLoading, error } = useTrip(id)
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

    addToDiaryMutation.mutate({
      tripId: trip.id,
      rating,
      notes,
    })

    toast.success('added to diary')
    setShowDiaryDialog(false)
  }

  const { data: tags } = useQuery(getTripTagsQueryOptions(id))

  const { auth } = Route.useRouteContext()

  const userId = auth.session?.user.id
  const isTripCreator = userId === trip?.createdBy

  const isInDiary = trip?.isInDiary

  const removeFromDiary = useDeleteDiaryEntry()

  const days = daysUntilStart(trip?.startDate)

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

  if (isLoading) return <div className="p-6">Loading…</div>
  if (error) return <div className="p-6 text-red-500">Error loading trip</div>
  if (!trip) return <div className="p-6">Trip not found</div>

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <button
          onClick={handleBack}
          className="border-2 border-transparent hover:border-accent rounded-full p-1 focus:outline-none"
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} />
        </button>
        {isTripCreator && !isInDiary && (
          <EditTripDetails
            isTripCreator={isTripCreator}
            trip={trip}
            tags={tags || []}
          />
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

      <section className="relative bg-slate-50 overflow-hidden rounded-3xl border border-dashed bg-linear-to-br from-background to-muted/20 p-6 md:p-12">
        <div className="relative z-10">
          {/* Status Badge - Top Right */}
          <div className="flex justify-between items-start ">
            <div className="flex-1">
              <Badge
                variant="outline"
                className="capitalize mb-4 px-3 py-1.5 font-medium"
              >
                {trip.status}
              </Badge>
            </div>
            {trip.status === 'completed' && !trip.isInDiary && (
              <Badge
                onClick={() => setShowDiaryDialog(true)}
                className=" px-3 py-1.5 font-medium cursor-pointer hover:opacity-80 transition"
              >
                <HugeiconsIcon icon={PlusSignIcon} data-icon="inline-start" />
                Add to diary
              </Badge>
            )}
            {days !== null && days !== 0 && (
              <div>
                <Badge
                  variant="outline"
                  className="capitalize mb-4 px-3 py-1.5  font-medium"
                >
                  <span>
                    Starts in{' '}
                    <span className="font-semibold text-foreground">
                      {days}
                    </span>{' '}
                    day{days !== 1 ? 's' : ''}
                  </span>
                </Badge>
              </div>
            )}
          </div>

          {/* Title */}
          <h1 className="text-4xl text-balance md:text-5xl font-bold tracking-tight mb-6">
            {trip.title}
          </h1>

          {/* Meta Info */}
          <div className="flex flex-col gap-5 mb-6">
            {trip.destination && (
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <div className="flex items-center justify-center w-9 h-9 rounded-full bg-background border">
                  <HugeiconsIcon
                    icon={PinLocation02Icon}
                    size={18}
                    strokeWidth={2}
                  />
                </div>
                <span className="text-base font-medium">
                  {trip.destination}
                </span>
              </div>
            )}
            {trip.startDate && (
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <div className="flex items-center justify-center w-9 h-9 rounded-full bg-background border">
                  <HugeiconsIcon
                    icon={Calendar02Icon}
                    size={18}
                    strokeWidth={2}
                  />
                </div>
                <span className="text-base font-medium">
                  {new Date(trip.startDate).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            )}
          </div>

          {/* Description */}
          {trip.description && (
            <p className="text-base leading-relaxed text-muted-foreground max-w-3xl mb-6">
              {trip.description}
            </p>
          )}

          {/* Tags */}

          {tags?.length != 0 && (
            <div className="pt-2">
              <Tags tags={tags || []} />
            </div>
          )}
        </div>
      </section>

      {/* Members */}
      <section className="w-full rounded-2xl border border-dashed bg-background p-6 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold tracking-tight">Members</h2>
            <span className="text-sm text-muted-foreground">
              ({trip.members.length})
            </span>
          </div>
          {isTripCreator && <InviteUsersDrawer trip={trip} tripId={trip.id} />}
        </div>

        {/*  Member List */}
        <div className="space-y-2">
          {trip.members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-lg border border-dashed p-3 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="text-xs">
                    {member.user.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <p className="text-sm font-medium truncate">
                  {member.user.name}
                </p>

                {member.rating != null && (
                  <Rating
                    style={{ maxWidth: 100 }}
                    value={member.rating}
                    readOnly
                  />
                )}
              </div>

              {member.role === 'admin' && (
                <Badge className="capitalize text-xs">Creator</Badge>
              )}
            </div>
          ))}
        </div>
      </section>
      <CommentsSection currentUserId={String(userId)} tripId={Number(id)} />
      <AddToDiaryDialog
        open={showDiaryDialog}
        onOpenChange={setShowDiaryDialog}
        onSubmit={handleAddToDiary}
        isLoading={addToDiaryMutation.isPending}
      />
    </div>
  )
}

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
    console.log('Adding to diary:', { rating, notes })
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
          <div className="space-y-2">
            <Rating
              value={rating}
              onChange={setRating}
              style={{ maxWidth: 250 }}
              halfFillMode="svg"
            />
          </div>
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
