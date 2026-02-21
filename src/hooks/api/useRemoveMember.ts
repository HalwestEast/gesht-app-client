import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

interface RemoveMemberParams {
  tripId: number
  memberId: number
}

interface RemoveMemberResponse {
  success: boolean
  message: string
  data: {
    message: string
  }
}

/**
 * Remove a member from a trip
 */
export function useRemoveMember() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ tripId, memberId }: RemoveMemberParams) => {
      return apiFetch<RemoveMemberResponse>(
        `/api/trips/${tripId}/members/${memberId}`,
        {
          method: 'DELETE',
        },
      )
    },
    onMutate: async ({ tripId }) => {
      // Cancel any outgoing refetches for this trip
      await queryClient.cancelQueries({ queryKey: ['trips', tripId] })

      // Optionally: Get current trip data for rollback
      const previousTrip = queryClient.getQueryData(['trips', tripId])

      return { previousTrip }
    },
    onError: (_err, { tripId }, context) => {
      // Rollback to previous state on error
      if (context?.previousTrip) {
        queryClient.setQueryData(['trips', tripId], context.previousTrip)
      }
    },
    onSuccess: (_data, { tripId }) => {
      // Invalidate and refetch trip data
      queryClient.invalidateQueries({ queryKey: ['trips', tripId] })
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })
}
