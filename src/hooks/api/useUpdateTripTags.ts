import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripKeys } from './QueryKeysFactory/TripKeys'
import { tagKeys } from './QueryKeysFactory/TagKeys'
import { apiFetch } from '@/utils/apiClient'

interface UpdateTripTagsParams {
  tripId: string
  tags: Array<string>
}

interface Tag {
  id: number
  name: string
  userId: number
  createdAt: string
}

interface UpdateTripTagsResponse {
  success: boolean
  data: {
    tags: Array<Tag>
  }
}

export function useUpdateTripTags() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ tripId, tags }: UpdateTripTagsParams) => {
      return apiFetch<UpdateTripTagsResponse>(`/api/trips/${tripId}/tags`, {
        method: 'PUT',
        body: JSON.stringify({ tags }),
      })
    },

    onMutate: async ({ tripId }) => {
      const id = String(tripId)

      await queryClient.cancelQueries({ queryKey: tripKeys.detail(id) })
      await queryClient.cancelQueries({ queryKey: tagKeys.tripTags(id) })

      const previousTrip = queryClient.getQueryData(tripKeys.detail(id))
      const previousTags = queryClient.getQueryData(tagKeys.tripTags(id))

      return { previousTrip, previousTags }
    },

    onError: (_err, { tripId }, context) => {
      const id = String(tripId)

      if (context?.previousTrip) {
        queryClient.setQueryData(tripKeys.detail(id), context.previousTrip)
      }
      if (context?.previousTags) {
        queryClient.setQueryData(tagKeys.tripTags(id), context.previousTags)
      }
    },

    onSuccess: (data, { tripId }) => {
      const id = String(tripId)

      queryClient.setQueryData(tagKeys.tripTags(id), data.data.tags)

      queryClient.invalidateQueries({
        queryKey: tagKeys.tripTags(id),
        refetchType: 'active',
      })
      queryClient.invalidateQueries({
        queryKey: tripKeys.detail(id),
        refetchType: 'active',
      })
    },

    onSettled: (_data, _error, { tripId }) => {
      const id = String(tripId)

      queryClient.invalidateQueries({ queryKey: tagKeys.tripTags(id) })
      queryClient.invalidateQueries({ queryKey: tripKeys.detail(id) })
    },
  })
}
