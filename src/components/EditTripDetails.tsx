import { useUpdateTrip } from '@/hooks/api/useEditTripDetails'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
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
import { Input } from '@/components/ui/input'
import { Button } from './ui/button'
import { PenIcon, PlusIcon } from 'lucide-react'
import { MapsEditingIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { Textarea } from './ui/textarea'
import { useNavigate } from '@tanstack/react-router'
import { useDeleteTrip, useRemoveTrip } from '@/hooks/api/useDeleteTrip'
import type { Tag } from '@/hooks/api/getTagsQueryOptions'
import { EditTags } from './EditTags'
import { Badge } from './ui/badge'
type TripFormData = {
  title: string
  description: string
  destination: string
  startDate: string
  endDate: string
}

export function EditTripDetails({
  trip,
  isTripCreator,
  tags,
}: {
  trip: any
  isTripCreator: boolean
  tags: Array<Tag>
}) {
  const updateTrip = useUpdateTrip()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const [open, setOpen] = useState(false)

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

  const form = useForm<TripFormData>({
    defaultValues: initialValues,
    onSubmit: ({ value }) => {
      // Build object with only changed fields
      const changedFields: Partial<TripFormData> = {}

      if (value.title !== initialValues.title) {
        changedFields.title = value.title
      }
      if (value.description !== initialValues.description) {
        changedFields.description = value.description
      }
      if (value.destination !== initialValues.destination) {
        changedFields.destination = value.destination
      }
      if (value.startDate !== initialValues.startDate) {
        changedFields.startDate = value.startDate
      }
      if (value.endDate !== initialValues.endDate) {
        changedFields.endDate = value.endDate
      }

      // If nothing changed, just close the drawer
      if (Object.keys(changedFields).length === 0) {
        setIsDrawerOpen(false)
        return
      }

      updateTrip.mutate(
        {
          tripId: trip.id,
          body: changedFields,
        },
        {
          onSuccess: () => {
            setIsDrawerOpen(false)
            toast.success('Trip Details updated successfully', {
              position: 'top-center',
            })
          },
        },
      )
    },
  })

  return (
    <div>
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <DrawerTrigger asChild>
          <Button size={'icon'} variant={'outline'} className="rounded-full">
            <HugeiconsIcon size={'30'} icon={MapsEditingIcon} strokeWidth={2} />
          </Button>
        </DrawerTrigger>
        <DrawerContent className="min-h-[90dvh] px-2">
          <DrawerHeader>
            <DrawerTitle>Edit Trip Details</DrawerTitle>
            <DrawerDescription>
              Update your trip information below.
            </DrawerDescription>
          </DrawerHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              form.handleSubmit()
            }}
          >
            <div className="flex flex-col gap-4 p-4">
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
                    <label
                      htmlFor="destination"
                      className="text-sm font-medium"
                    >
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
                    <label
                      htmlFor="description"
                      className="text-sm font-medium"
                    >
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
                      onClick={(e) => {
                        // Force date picker to open on click
                        e.currentTarget.showPicker?.()
                      }}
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
                      onClick={(e) => {
                        // Force date picker to open on click
                        e.currentTarget.showPicker?.()
                      }}
                    />
                  </div>
                )}
              </form.Field>
              <div className="border-t pt-4 mt-2">
                <label className="text-sm font-medium mb-2 block">Tags</label>
                <button
                  type="button"
                  onClick={() => setOpen(true)}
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
            </div>
            <DrawerFooter>
              <Button type="submit" disabled={updateTrip.isPending}>
                {updateTrip.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
              <DrawerClose asChild>
                <Button variant="outline" type="button">
                  Cancel
                </Button>
              </DrawerClose>

              {isTripCreator && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant={'destructive'}>Delete</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this trip?</AlertDialogTitle>
                      {/* <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              account from our servers.
            </AlertDialogDescription> */}
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        disabled={deleteTrip.isPending}
                        onClick={() => handleDelete(trip.id, trip.status)}
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <EditTags
        tripId={Number(trip.id)}
        open={open}
        setOpen={setOpen}
        tags={tags}
      />
    </div>
  )
}
