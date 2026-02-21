import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

interface UpdateTripTagsParams {
  tripId: number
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

/**
 * Update trip tags (replaces existing tags)
 */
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
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['trip', String(tripId)] })
      await queryClient.cancelQueries({
        queryKey: ['trip-tags', String(tripId)],
      })

      // Snapshot previous values
      const previousTrip = queryClient.getQueryData(['trip', String(tripId)])
      const previousTags = queryClient.getQueryData([
        'trip-tags',
        String(tripId),
      ])

      return { previousTrip, previousTags }
    },

    onError: (_err, { tripId }, context) => {
      // Rollback on error
      if (context?.previousTrip) {
        queryClient.setQueryData(['trip', String(tripId)], context.previousTrip)
      }
      if (context?.previousTags) {
        queryClient.setQueryData(
          ['trip-tags', String(tripId)],
          context.previousTags,
        )
      }
    },

    onSuccess: (data, { tripId }) => {
      // Optimistically update the cache with new tags
      queryClient.setQueryData(['trip-tags', String(tripId)], data.data.tags)

      // Then invalidate to ensure we have the latest from server
      queryClient.invalidateQueries({
        queryKey: ['trip-tags', String(tripId)],
        refetchType: 'active',
      })
      queryClient.invalidateQueries({
        queryKey: ['trip', String(tripId)],
        refetchType: 'active',
      })
    },

    onSettled: (_data, _error, { tripId }) => {
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['trip-tags', String(tripId)] })
      queryClient.invalidateQueries({ queryKey: ['trip', String(tripId)] })
    },
  })
}
