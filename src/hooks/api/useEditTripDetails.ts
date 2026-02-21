import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

type UpdateTripRequest = {
  title?: string
  destination?: string
  startDate?: string
  endDate?: string
  description?: string
}

/**
 * Update Trip Details
 */
export function useUpdateTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      tripId,
      body,
    }: {
      tripId: number
      body: UpdateTripRequest
    }) => {
      return apiFetch(`/api/trips/${tripId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
    },
    onSuccess: (data, variables) => {
   
      queryClient.invalidateQueries({ queryKey: ['trip', variables.tripId] })
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })
}