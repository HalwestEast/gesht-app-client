import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Rating, Star } from '@smastrom/react-rating'
import {
  ArrowLeft02Icon,
  Message01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { BookX, LogOut, MoreVertical } from 'lucide-react'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { HugeiconsIcon } from '@hugeicons/react'
import { toast } from 'sonner'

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

import { EditTripDetails } from '@/components/EditTripDetails'
import CommentsSection from '@/components/CommentsSection'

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
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useDeleteDiaryEntry } from '@/hooks/api/useDeleteDiaryEntry'
import { TripDetailsSkeleton } from '@/components/skeltons/TripDetailsSkelton'
import { TripImages } from '@/components/TripImages'
import { MembersTab } from '@/components/Memberstab'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { TripHero } from '@/components/trip-hero/TripHero'
import { TripStrip } from '@/components/trip-hero/TripStrip'
import { TripMap } from '@/components/trip-map/TripMap'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/(app)/trips/$id')({
  component: RouteComponent,
  pendingComponent: () => <TripDetailsSkeleton />,
})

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
    addToDiaryMutation.mutate(
      { tripId: Number(trip.id), rating, notes },
      {
        onSuccess: () => {
          toast.success('Added to diary')
          setShowDiaryDialog(false)
        },
        onError: () => {
          toast.error('Failed to add to diary')
        },
      },
    )
  }

  const { data: tags } = useQuery(getTripTagsQueryOptions(String(id)))

  const { auth } = Route.useRouteContext()
  const userId = auth.session?.user.id
  const isTripCreator = String(userId) === String(trip.createdBy)
  const isMember = trip.members.some(
    (member) => String(member.user.id) === String(userId),
  )
  const isTripAdmin = trip.members.some(
    (member) =>
      member.role === 'admin' && String(member.user.id) === String(userId),
  )
  const isInDiary = trip.isInDiary
  const removeFromDiary = useDeleteDiaryEntry()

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

  if (error)
    return (
      <p className="rounded-3xl border-2 border-ink bg-rose-100 p-5 font-bold text-ink shadow-pop">
        Error loading trip
      </p>
    )

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top bar: back on the left; edit (trip creator) or the trip menu on the right */}
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="icon-lg"
          className="rounded-full"
          onClick={handleBack}
          aria-label="Go back"
        >
          <HugeiconsIcon
            icon={ArrowLeft02Icon}
            strokeWidth={2.5}
            className="size-5 rtl:rotate-180"
          />
        </Button>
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

      <TripHero
        trip={trip}
        tags={tags}
        onAddToDiary={
          trip.status === 'completed' && !trip.isInDiary
            ? () => setShowDiaryDialog(true)
            : undefined
        }
      />

      <TripMap
        trip={trip}
        canEdit={(isTripCreator || isTripAdmin) && !isInDiary}
      />

      {/* Images */}
      <TripImages
        tripId={String(trip.id)}
        images={trip.images}
        isMember={isMember || isTripCreator}
        isTripCreator={isTripCreator}
      />

      {/* Members + Comments tabs */}
      <Tabs defaultValue="members" className="gap-4">
        {/* h-13 makes each tab 40px tall, a comfortable tap target */}
        <TabsList className="h-13 w-full">
          <TabsTrigger value="members">
            <HugeiconsIcon icon={UserGroupIcon} size={16} strokeWidth={2.5} />
            Members
            <Sticker
              tone="yellow"
              tilt="none"
              className="px-2 py-0 shadow-none"
            >
              {trip.members.length}
            </Sticker>
          </TabsTrigger>
          <TabsTrigger value="comments">
            <HugeiconsIcon icon={Message01Icon} size={16} strokeWidth={2.5} />
            Comments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <MembersTab trip={trip} tripId={id} isTripCreator={isTripCreator} />
        </TabsContent>

        <TabsContent value="comments">
          <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop-sm sm:p-6">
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
        tripId={trip.id}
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
          icon: <BookX className="size-6" />,
          title: 'Remove from Diary?',
          description:
            'This trip will be removed from your diary and you will lose access to it.',
          action: isLoading ? 'Removing...' : 'Remove',
        }
      : {
          icon: <LogOut className="size-6" />,
          title: 'Leave Trip?',
          description:
            'Are you sure you want to leave this trip? You will no longer have access to trip details and updates.',
          action: isLoading ? 'Leaving...' : 'Leave Trip',
        }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon-lg"
            className="rounded-full"
            aria-label="Trip options"
          >
            <MoreVertical className="size-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          {onLeaveTrip && (
            <DropdownMenuItem
              variant="destructive"
              className="py-2.5 font-bold"
              onSelect={() => setConfirmDialog('leave')}
            >
              <LogOut />
              Leave Trip
            </DropdownMenuItem>
          )}
          {onRemoveFromDiary && (
            <DropdownMenuItem
              variant="destructive"
              className="py-2.5 font-bold"
              onSelect={() => setConfirmDialog('diary')}
            >
              <BookX />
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
            <AlertDialogMedia className="size-14 rounded-2xl border-2 border-ink bg-rose-200 text-ink shadow-pop-sm">
              {dialogCopy.icon}
            </AlertDialogMedia>
            <AlertDialogTitle className="text-xl font-black text-ink">
              {dialogCopy.title}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-ink/70">
              {dialogCopy.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {/* size="lg" keeps the buttons at least 40px tall for fingers */}
            <AlertDialogCancel size="lg">Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              size="lg"
              onClick={handleConfirm}
              disabled={isLoading}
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
  /** The trip's id, so the dialog can use the trip's colour and pattern */
  tripId?: number
}

/** Yellow stars with ink outlines, to match the pop look */
const STAR_STYLES = {
  itemShapes: Star,
  itemStrokeWidth: 2,
  activeFillColor: '#fde047', // Tailwind yellow-300
  activeStrokeColor: '#18181b', // ink
  inactiveFillColor: '#ffffff',
  inactiveStrokeColor: '#18181b',
}

export function AddToDiaryDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  tripId = 0,
}: AddToDiaryDialogProps) {
  const [rating, setRating] = useState(0)
  const [notes, setNotes] = useState('')
  const { palette, pattern, patternScale } = getTripTheme(tripId)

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
      {/* pt-9 leaves room for the coloured strip along the top edge */}
      <DialogContent className="overflow-hidden pt-9 sm:max-w-[425px]">
        <TripStrip tripId={tripId} />
        <DialogHeader>
          <DialogTitle className="text-2xl font-black text-ink">
            Add to Diary
          </DialogTitle>
          <DialogDescription className="text-ink/70">
            Rate your trip experience
          </DialogDescription>
        </DialogHeader>
        {/* The stars sit on a pale panel in the trip's colours */}
        <div
          className={cn(
            'relative flex justify-center overflow-hidden rounded-2xl border-2 border-ink px-4 py-6',
            palette.tint,
          )}
        >
          <Pattern
            name={pattern}
            seed={tripId}
            scale={patternScale}
            className="text-ink/[0.06]"
          />
          <Rating
            value={rating}
            onChange={setRating}
            itemStyles={STAR_STYLES}
            className="relative"
            style={{ maxWidth: 220 }}
          />
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="h-11"
            onClick={handleCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            className="h-11"
            onClick={handleSubmit}
            disabled={isLoading || rating === 0}
          >
            {isLoading ? 'Adding...' : 'Add to Diary'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
