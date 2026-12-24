import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

interface LeaveTripParams {
  tripId: number
}

interface LeaveTripResponse {
  success: boolean
  message: string
  data: {
    message: string
  }
}

/**
 * Leave a trip as a member
 */
export function useLeaveTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ tripId }: LeaveTripParams) => {
      return apiFetch<LeaveTripResponse>(`/api/trips/${tripId}/leave`, {
        method: 'POST',
      })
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
      // Leaving deleted your notifications about this trip
      queryClient.invalidateQueries({ queryKey: ['activity'] })
    },
  })
}
