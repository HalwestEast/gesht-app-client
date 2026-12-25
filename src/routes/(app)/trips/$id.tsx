import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Rating, Star } from '@smastrom/react-rating'
import {
  ArrowLeft02Icon,
  Image01Icon,
  InformationCircleIcon,
  MapsLocation01Icon,
  Message01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { BookX, LogOut, MoreVertical } from 'lucide-react'
import {
  usePrefetchQuery,
  useQuery,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { HugeiconsIcon } from '@hugeicons/react'
import { toast } from 'sonner'

import { useGetTripByIdQueryOptions } from '@/hooks/api/useGetTrip'
import { Arrival } from '@/components/motion/Arrival'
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
import { getTripResponsibilitiesOptions } from '@/hooks/api/Useresponsibilities'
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

/** The page's other tabs. Details is the default, so it isn't in the address. */
type OtherTab = 'photos' | 'map'
const isOtherTab = (value: unknown): value is OtherTab =>
  value === 'photos' || value === 'map'

export const Route = createFileRoute('/(app)/trips/$id')({
  // `?tab=photos` or `?tab=map` opens that tab, so reloading the page or
  // sharing its link leads to the same place. Anything else must become
  // undefined here, or the router keeps it and no tab would be open.
  validateSearch: (search: Record<string, unknown>): { tab?: OtherTab } => ({
    tab: isOtherTab(search.tab) ? search.tab : undefined,
  }),
  // Opening another trip starts the page afresh. Otherwise a half-written
  // comment would move along and could be posted on the wrong trip.
  remountDeps: ({ params }) => params,
  component: RouteComponent,
  pendingComponent: () => <TripDetailsSkeleton />,
})

function RouteComponent() {
  const { id } = Route.useParams()
  // The page waits for the trip in the next line. Ask for these along with it,
  // not after it.
  usePrefetchQuery(getTripTagsQueryOptions(id))
  usePrefetchQuery(getTripResponsibilitiesOptions(id))
  const { data: trip, error } = useSuspenseQuery(useGetTripByIdQueryOptions(id))
  const router = useRouter()
  const navigate = useNavigate()

  const { tab = 'details' } = Route.useSearch()
  const openTab = (value: string) => {
    void navigate({
      to: '.',
      search: (prev) => ({
        ...prev,
        tab: isOtherTab(value) ? value : undefined,
      }),
      // Back should leave the trip, not walk back through its tabs
      replace: true,
      resetScroll: false,
    })
  }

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
          toast.error("Couldn't add to diary. Try again.")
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
        Couldn't load the trip. Reload the page.
      </p>
    )

  return (
    <Arrival className="space-y-5 sm:space-y-6">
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
            className="size-5 motion-safe:group-hover/button:-translate-x-0.5 rtl:rotate-180"
          />
        </Button>
        {/* Not on Details: there, the trip's name is in the header card */}
        <h1
          dir="auto"
          className={cn(
            'min-w-0 flex-1 truncate text-center text-lg font-black text-ink transition-[opacity,visibility] duration-300',
            tab === 'details' && 'invisible opacity-0',
          )}
        >
          {trip.title}
        </h1>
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

      <Tabs value={tab} onValueChange={openTab} className="gap-5 sm:gap-6">
        <TabsList aria-label="Trip sections" className="h-13 w-full">
          <TabsTrigger value="details" className="px-2 sm:px-3">
            <HugeiconsIcon
              icon={InformationCircleIcon}
              size={16}
              strokeWidth={2.5}
            />
            Details
          </TabsTrigger>
          <TabsTrigger value="photos" className="px-2 sm:px-3">
            <HugeiconsIcon icon={Image01Icon} size={16} strokeWidth={2.5} />
            Photos
            {trip.images.length > 0 && (
              <Sticker
                tone="yellow"
                tilt="none"
                className="px-2 py-0 shadow-none"
              >
                {trip.images.length}
              </Sticker>
            )}
          </TabsTrigger>
          <TabsTrigger value="map" className="px-2 sm:px-3">
            <HugeiconsIcon
              icon={MapsLocation01Icon}
              size={16}
              strokeWidth={2.5}
            />
            Map
          </TabsTrigger>
        </TabsList>

        {/*
          Details and Photos stay on the page while hidden (forceMount), so
          switching tabs never loses a half-written comment or a running
          upload. The map is only loaded once its tab is opened.
        */}
        <TabsContent
          value="details"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden sm:space-y-6"
        >
          <TripHero
            trip={trip}
            tags={tags}
            onAddToDiary={
              trip.status === 'completed' && !trip.isInDiary
                ? () => setShowDiaryDialog(true)
                : undefined
            }
          />

          {/* Members + Comments tabs */}
          <Tabs defaultValue="members" className="gap-4">
            {/* h-13 makes each tab 40px tall, a comfortable tap target */}
            <TabsList className="h-13 w-full">
              <TabsTrigger value="members">
                <HugeiconsIcon
                  icon={UserGroupIcon}
                  size={16}
                  strokeWidth={2.5}
                />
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
                <HugeiconsIcon
                  icon={Message01Icon}
                  size={16}
                  strokeWidth={2.5}
                />
                Comments
              </TabsTrigger>
            </TabsList>

            {/* These stay on the page too, or a half-written note or comment
                would be gone when you look at the other tab */}
            <TabsContent
              value="members"
              forceMount
              className="data-[state=inactive]:hidden"
            >
              <MembersTab
                trip={trip}
                currentUserId={String(userId)}
                isTripCreator={isTripCreator}
                canManageRoles={isTripCreator || isTripAdmin}
              />
            </TabsContent>

            <TabsContent
              value="comments"
              forceMount
              className="data-[state=inactive]:hidden"
            >
              <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop-sm sm:p-6">
                <CommentsSection
                  currentUserId={String(userId)}
                  tripId={Number(id)}
                />
              </section>
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent
          value="photos"
          forceMount
          className="data-[state=inactive]:hidden"
        >
          <TripImages
            tripId={String(trip.id)}
            images={trip.images}
            isMember={isMember || isTripCreator}
            isTripCreator={isTripCreator}
          />
        </TabsContent>

        <TabsContent value="map">
          <TripMap
            trip={trip}
            canEdit={(isTripCreator || isTripAdmin) && !isInDiary}
          />
        </TabsContent>
      </Tabs>

      <AddToDiaryDialog
        open={showDiaryDialog}
        onOpenChange={setShowDiaryDialog}
        onSubmit={handleAddToDiary}
        isLoading={addToDiaryMutation.isPending}
        tripId={trip.id}
      />
    </Arrival>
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
          title: 'Remove from diary?',
          description: "You'll lose access to this trip.",
          action: isLoading ? 'Removing…' : 'Remove',
        }
      : {
          icon: <LogOut className="size-6" />,
          title: 'Leave trip?',
          description: "You'll lose access to this trip.",
          action: isLoading ? 'Leaving…' : 'Leave',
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
              Leave trip
            </DropdownMenuItem>
          )}
          {onRemoveFromDiary && (
            <DropdownMenuItem
              variant="destructive"
              className="py-2.5 font-bold"
              onSelect={() => setConfirmDialog('diary')}
            >
              <BookX />
              Remove from diary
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
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* pt-9 leaves room for the coloured strip along the top edge */}
      <DialogContent className="overflow-hidden pt-9 sm:max-w-[425px]">
        <TripStrip tripId={tripId} />
        <DialogHeader>
          <DialogTitle className="text-2xl font-black text-ink">
            Add to diary
          </DialogTitle>
          <DialogDescription className="text-ink/70">
            Rate this trip
          </DialogDescription>
        </DialogHeader>
        <DiaryForm
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
          isLoading={isLoading}
          tripId={tripId}
        />
      </DialogContent>
    </Dialog>
  )
}

/**
 * The stars and the buttons. They come and go with the dialog, so it starts
 * empty every time, and your stars stay while it saves and closes.
 */
function DiaryForm({
  onSubmit,
  onCancel,
  isLoading,
  tripId,
}: {
  onSubmit: (rating: number) => void
  onCancel: () => void
  isLoading?: boolean
  tripId: number
}) {
  const [rating, setRating] = useState(0)
  const { palette, pattern, patternScale } = getTripTheme(tripId)

  return (
    <>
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
          transition="zoom"
          className="relative"
          style={{ maxWidth: 220 }}
        />
      </div>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          className="h-11"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          className="h-11 min-w-28"
          onClick={() => onSubmit(rating)}
          disabled={isLoading || rating === 0}
        >
          {isLoading ? 'Adding…' : 'Add'}
        </Button>
      </DialogFooter>
    </>
  )
}
