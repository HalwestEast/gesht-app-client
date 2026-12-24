import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

interface AddTripToDiaryParams {
  tripId: number
  rating: number
  notes?: string
}

interface AddTripToDiaryResponse {
  success: boolean
  message: string
  data: {
    id: number
    tripId: number
    notes: string | null
    addedAt: string
  }
}

/**
 * Add a completed trip to the user's diary
 */
export function useAddTripToDiary() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ tripId, notes, rating }: AddTripToDiaryParams) => {
      return apiFetch<AddTripToDiaryResponse>(`/api/trips/${tripId}/diary`, {
        method: 'POST',
        body: JSON.stringify({ notes, rating }),
      })
    },

    onMutate: async ({ tripId }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['trips'] })

      // Snapshot current trips list (for rollback)
      const previousTrips = queryClient.getQueryData(['trips'])

      // Optimistically remove trip from trips feed
      queryClient.setQueryData(['trips'], (old: any) => {
        if (!old) return old
        return old.filter((trip: any) => trip.id !== tripId)
      })

      return { previousTrips }
    },

    onError: (_err, _variables, context) => {
      // Rollback if request fails
      if (context?.previousTrips) {
        queryClient.setQueryData(['trips'], context.previousTrips)
      }
    },

    onSuccess: (_data, { tripId }) => {
      // Refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      queryClient.invalidateQueries({ queryKey: ['trips-diary'] })
      // Your profile shows how many trips are in your diary
      queryClient.invalidateQueries({ queryKey: ['users', 'profile'] })
      queryClient.invalidateQueries({ queryKey: ['trips', tripId] })
    },
  })
}
