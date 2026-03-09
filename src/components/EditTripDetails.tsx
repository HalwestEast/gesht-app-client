import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { toast } from 'sonner'
import { Pencil, MapPin, AlignLeft, Calendar, Tags, Trash2 } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from './ui/button'
import { Textarea } from './ui/textarea'
import { Label } from './ui/label'
import { EditTags } from './EditTags'
import { Badge } from './ui/badge'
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
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { MapsEditingIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'

type TripFormData = {
  title: string
  description: string
  destination: string
  startDate: string
  endDate: string
}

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
    if (tripStatus === 'completed') {
      removeTrip.mutate(tripId, {
        onSuccess: () => {
          toast.success('Trip removed from your feed', {
            position: 'bottom-center',
          })
        },
        onError: (error) => {
          toast.error(`Failed to remove trip: ${error}`)
        },
      })
    } else {
      deleteTrip.mutate(tripId, {
        onSuccess: () => {
          toast.success('Trip deleted', { position: 'bottom-center' })
        },
        onError: (error) => {
          toast.error(`Failed to delete trip: ${error}`)
        },
      })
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
            toast.success('Trip updated successfully', {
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
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="title"
              className="flex items-center gap-2 text-sm font-medium"
            >
              <Pencil size={15} className="text-muted-foreground" />
              Trip name
            </Label>
            <Input
              id="title"
              placeholder="e.g. Summer in Lisbon 🌊"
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
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="destination"
              className="flex items-center gap-2 text-sm font-medium"
            >
              <MapPin size={15} className="text-muted-foreground" />
              Destination
            </Label>
            <Input
              id="destination"
              placeholder="e.g. Tokyo, Japan 🗾"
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
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="description"
              className="flex items-center gap-2 text-sm font-medium"
            >
              <AlignLeft size={15} className="text-muted-foreground" />
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Activities, goals, must-eats — anything goes..."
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
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="startDate"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <Calendar size={15} className="text-muted-foreground" />
                Departing
              </Label>
              <Input
                id="startDate"
                type="date"
                className="cursor-pointer"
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
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="endDate"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <Calendar size={15} className="text-muted-foreground" />
                Returning
              </Label>
              <Input
                id="endDate"
                type="date"
                className="cursor-pointer"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker()}
              />
            </div>
          )}
        </form.Field>
      </div>

      {/* Tags */}
      <div className="flex flex-col gap-1.5">
        <Label className="flex items-center gap-2 text-sm font-medium">
          <Tags size={15} className="text-muted-foreground" />
          Tags
        </Label>
        <button
          type="button"
          onClick={() => setTagsOpen(true)}
          className="w-full text-left"
        >
          <div className="flex flex-wrap gap-2 min-h-10 px-3 py-2.5 border border-input rounded-md hover:bg-accent/50 transition-colors">
            {tags && tags.length > 0 ? (
              tags.map((tag) => (
                <Badge
                  key={tag.id}
                  variant="secondary"
                  className="rounded-full"
                >
                  {tag.name}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">
                Click to add tags...
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Delete */}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline" className="text-destructive mt-2 w-full">
            <Trash2 size={15} />
            {trip.status === 'completed'
              ? 'Remove from feed'
              : 'Delete this trip'}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {trip.status === 'completed'
                ? 'Remove this trip from your feed?'
                : 'Are you sure you want to delete this trip?'}
            </AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDelete(trip.id, trip.status)}
            >
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )

  const footerActions = [
    {
      label: updateTrip.isPending ? 'Saving...' : 'Save changes',
      onClick: () => form.handleSubmit(),
    },
  ]

  return (
    <div>
      <ResponsiveModal
        open={isOpen}
        onOpenChange={setIsOpen}
        trigger={
          <Button size="icon" variant="outline" className="rounded-full">
            <HugeiconsIcon icon={MapsEditingIcon} />
          </Button>
        }
        title="Edit trip"
        description="Update your trip details below."
        actions={footerActions}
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
