import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { toast } from 'sonner'
import { AlignLeft, Calendar, MapPin, Pencil, Tags, Trash2 } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { MapsEditingIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { Button } from './ui/button'
import { Textarea } from './ui/textarea'
import { Label } from './ui/label'
import { EditTags } from './EditTags'
import { ResponsiveModal } from './ResponsiveModal'
import type { Tag } from '@/hooks/api/getTagsQueryOptions'
import { useUpdateTrip } from '@/hooks/api/useEditTripDetails'
import { Input } from '@/components/ui/input'
import { useDeleteTrip, useRemoveTrip } from '@/hooks/api/useDeleteTrip'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Sticker } from '@/components/pop/Sticker'
import { TripStrip } from '@/components/trip-hero/TripStrip'

type TripFormData = {
  title: string
  description: string
  destination: string
  startDate: string
  endDate: string
}

/** Small uppercase field labels, like the labels on a boarding pass */
const LABEL_CLASS = 'text-[11px] font-extrabold text-ink/60 uppercase'

export function EditTripDetails({
  trip,
  tags,
}: {
  trip: any
  tags: Array<Tag>
}) {
  const updateTrip = useUpdateTrip()
  const [isOpen, setIsOpen] = useState(false)
  const [tagsOpen, setTagsOpen] = useState(false)

  const navigate = useNavigate()
  const deleteTrip = useDeleteTrip()
  const removeTrip = useRemoveTrip()

  const handleDelete = async (tripId: number, tripStatus: string) => {
    // We don't wait for the server, so this page may close before it answers.
    // The callbacks you can give to mutate() stop working then, but a promise
    // doesn't, so the message always shows.
    if (tripStatus === 'completed') {
      removeTrip.mutateAsync(tripId).then(
        () => toast.success('Trip removed', { position: 'bottom-center' }),
        () => toast.error("Couldn't remove the trip. Try again."),
      )
    } else {
      deleteTrip.mutateAsync(tripId).then(
        () => toast.success('Trip deleted', { position: 'bottom-center' }),
        () => toast.error("Couldn't delete the trip. Try again."),
      )
    }
    await navigate({ to: '/' })
  }

  const formatDateForInput = (date: string | Date | null | undefined) => {
    if (!date) return ''
    try {
      const d = new Date(date)
      if (isNaN(d.getTime())) return ''
      return d.toISOString().split('T')[0]
    } catch {
      return ''
    }
  }

  const initialValues = {
    title: trip?.title || '',
    description: trip?.description || '',
    destination: trip?.destination || '',
    startDate: formatDateForInput(trip?.startDate),
    endDate: formatDateForInput(trip?.endDate),
  }

  const form = useForm({
    defaultValues: initialValues,
    onSubmit: ({ value }) => {
      const changedFields: Partial<TripFormData> = {}

      if (value.title !== initialValues.title) changedFields.title = value.title
      if (value.description !== initialValues.description)
        changedFields.description = value.description
      if (value.destination !== initialValues.destination)
        changedFields.destination = value.destination
      if (value.startDate !== initialValues.startDate)
        changedFields.startDate = value.startDate
      if (value.endDate !== initialValues.endDate)
        changedFields.endDate = value.endDate

      if (Object.keys(changedFields).length === 0) {
        setIsOpen(false)
        return
      }

      updateTrip.mutate(
        { tripId: trip.id, body: changedFields },
        {
          onSuccess: () => {
            setIsOpen(false)
            toast.success('Trip updated', {
              position: 'bottom-center',
            })
          },
        },
      )
    },
  })

  const formContent = (
    <div className="flex flex-col gap-5">
      {/* Title */}
      <form.Field name="title">
        {(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="title" className={LABEL_CLASS}>
              <Pencil size={14} strokeWidth={2.5} />
              Trip name
            </Label>
            <Input
              id="title"
              dir="auto"
              className="h-11"
              placeholder="e.g. Summer in Lisbon"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </div>
        )}
      </form.Field>

      {/* Destination */}
      <form.Field name="destination">
        {(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="destination" className={LABEL_CLASS}>
              <MapPin size={14} strokeWidth={2.5} />
              Destination
            </Label>
            <Input
              id="destination"
              dir="auto"
              className="h-11"
              placeholder="e.g. Tokyo, Japan"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </div>
        )}
      </form.Field>

      {/* Description */}
      <form.Field name="description">
        {(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="description" className={LABEL_CLASS}>
              <AlignLeft size={14} strokeWidth={2.5} />
              Description
            </Label>
            <Textarea
              id="description"
              dir="auto"
              placeholder="Plans, what to bring, where to meet"
              rows={3}
              className="resize-none"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </div>
        )}
      </form.Field>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-3">
        <form.Field name="startDate">
          {(field) => (
            <div className="flex flex-col gap-2">
              <Label htmlFor="startDate" className={LABEL_CLASS}>
                <Calendar size={14} strokeWidth={2.5} />
                Start date
              </Label>
              <Input
                id="startDate"
                type="date"
                className="h-11 cursor-pointer"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker()}
              />
            </div>
          )}
        </form.Field>

        <form.Field name="endDate">
          {(field) => (
            <div className="flex flex-col gap-2">
              <Label htmlFor="endDate" className={LABEL_CLASS}>
                <Calendar size={14} strokeWidth={2.5} />
                End date
              </Label>
              <Input
                id="endDate"
                type="date"
                className="h-11 cursor-pointer"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker()}
              />
            </div>
          )}
        </form.Field>
      </div>

      {/* Tags: the whole box opens the tag editor */}
      <div className="flex flex-col gap-2">
        <Label className={LABEL_CLASS}>
          <Tags size={14} strokeWidth={2.5} />
          Tags
        </Label>
        <button
          type="button"
          onClick={() => setTagsOpen(true)}
          className="group flex min-h-11 w-full items-center gap-2 rounded-xl border-2 border-ink bg-white px-3 py-2 text-start transition-[background-color,box-shadow] outline-none hover:bg-yellow-50 hover:shadow-pop-sm focus-visible:ring-4 focus-visible:ring-sky-300/70"
        >
          <span className="flex flex-1 flex-wrap gap-1.5">
            {tags.length > 0 ? (
              tags.map((tag) => (
                <Sticker
                  key={tag.id}
                  tone="yellow"
                  tilt="none"
                  className="shadow-none"
                >
                  <span dir="auto">{tag.name}</span>
                </Sticker>
              ))
            ) : (
              <span className="text-sm font-medium text-ink/60">Add tags</span>
            )}
          </span>
          <Pencil
            size={14}
            strokeWidth={2.5}
            className="shrink-0 text-ink/60 transition-transform motion-safe:group-hover:-rotate-12"
          />
        </button>
      </div>

      {/* Delete, below a ticket divider so it sits apart from the form */}
      <div className="border-t-2 border-dashed border-ink/20 pt-5">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="outline"
              className="h-11 w-full text-rose-600 hover:bg-rose-50"
            >
              <Trash2
                size={15}
                className="motion-safe:group-hover/button:rotate-6"
              />
              {trip.status === 'completed' ? 'Remove trip' : 'Delete trip'}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia className="size-14 rounded-2xl border-2 border-ink bg-rose-200 text-ink shadow-pop-sm">
                <Trash2 className="size-6" />
              </AlertDialogMedia>
              <AlertDialogTitle className="text-xl font-black text-ink">
                {trip.status === 'completed'
                  ? 'Remove this trip from your list?'
                  : 'Delete this trip for everyone?'}
              </AlertDialogTitle>
            </AlertDialogHeader>
            <AlertDialogFooter>
              {/* size="lg" keeps the buttons at least 40px tall for fingers */}
              <AlertDialogCancel size="lg">Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                size="lg"
                onClick={() => handleDelete(trip.id, trip.status)}
              >
                {trip.status === 'completed' ? 'Remove' : 'Delete'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )

  const footerActions = [
    {
      label: updateTrip.isPending ? 'Saving…' : 'Save',
      onClick: () => form.handleSubmit(),
    },
  ]

  return (
    <div>
      <ResponsiveModal
        open={isOpen}
        onOpenChange={setIsOpen}
        trigger={
          <Button
            size="icon-lg"
            variant="outline"
            className="rounded-full"
            aria-label="Edit trip"
          >
            <HugeiconsIcon
              icon={MapsEditingIcon}
              strokeWidth={2}
              className="size-5 motion-safe:group-hover/button:-rotate-6"
            />
          </Button>
        }
        title="Edit trip"
        actions={footerActions}
        banner={<TripStrip tripId={trip.id} />}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
        >
          {formContent}
        </form>
      </ResponsiveModal>

      <EditTags
        tripId={String(trip.id)}
        open={tagsOpen}
        setOpen={setTagsOpen}
        tags={tags}
      />
    </div>
  )
}
