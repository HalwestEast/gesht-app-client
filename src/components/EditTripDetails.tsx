import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { toast } from 'sonner'
import { Delete02Icon, MapsEditingIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from './ui/button'
import { Textarea } from './ui/textarea'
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
            position: 'top-center',
          })
        },
        onError: (error) => {
          toast.error(`Failed to remove trip: ${error}`)
        },
      })
    } else {
      deleteTrip.mutate(tripId, {
        onSuccess: () => {
          toast.success('Trip deleted', { position: 'top-center' })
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
            toast.success('Trip Details updated successfully', {
              position: 'top-center',
            })
          },
        },
      )
    },
  })

  const formContent = (
    <div className="flex flex-col gap-4">
      <form.Field name="title">
        {(field) => (
          <div>
            <label htmlFor="title" className="text-sm font-medium">
              Title
            </label>
            <Input
              id="title"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Trip title"
            />
          </div>
        )}
      </form.Field>

      <form.Field name="destination">
        {(field) => (
          <div>
            <label htmlFor="destination" className="text-sm font-medium">
              Destination
            </label>
            <Input
              id="destination"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Where are you going?"
            />
          </div>
        )}
      </form.Field>

      <form.Field name="description">
        {(field) => (
          <div>
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <Textarea
              id="description"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Describe your trip"
            />
          </div>
        )}
      </form.Field>

      <form.Field name="startDate">
        {(field) => (
          <div>
            <label htmlFor="startDate" className="text-sm font-medium">
              Start Date
            </label>
            <Input
              id="startDate"
              type="date"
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
          <div>
            <label htmlFor="endDate" className="text-sm font-medium">
              End Date
            </label>
            <Input
              id="endDate"
              type="date"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              onClick={(e) => e.currentTarget.showPicker()}
            />
          </div>
        )}
      </form.Field>

      <div className="border-t pt-4 mt-2">
        <label className="text-sm font-medium mb-2 block">Tags</label>
        <button
          type="button"
          onClick={() => setTagsOpen(true)}
          className="w-full text-left"
        >
          <div className="flex flex-wrap gap-2 min-h-10 p-3 border rounded-md hover:bg-accent/50 transition-colors">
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
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline" className="text-destructive mt-6">
            <HugeiconsIcon icon={Delete02Icon} size={18} strokeWidth={2} />{' '}
            Delete this trip
          </Button>
        </AlertDialogTrigger>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Are you sure you want to delete this trip?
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
      label: updateTrip.isPending ? 'Saving...' : 'Save Changes',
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
            <HugeiconsIcon size="30" icon={MapsEditingIcon} strokeWidth={2} />
          </Button>
        }
        title="Edit Trip Details"
        description="Update your trip information below."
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
        tripId={Number(trip.id)}
        open={tagsOpen}
        setOpen={setTagsOpen}
        tags={tags}
      />
    </div>
  )
}
