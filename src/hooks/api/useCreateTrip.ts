import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripKeys } from './QueryKeysFactory/TripKeys'
import type { Trip } from './useGetTrip'
import { apiFetch } from '@/utils/apiClient'

/** What POST /api/trips takes. Empty strings mean "not set". */
export interface NewTrip {
  title: string
  destination: string
  description: string
  /** YYYY-MM-DD */
  startDate: string
  /** YYYY-MM-DD */
  endDate: string
  /** Ids of people you follow; each one gets an invite */
  invitedMembers: Array<string>
}

interface CreateTripResponse {
  success: boolean
  message: string
  /**
   * The API currently wraps the new trip twice: { data: { data: trip } }.
   * The single-wrapped shape is accepted too, in case that gets fixed.
   */
  data: { data: Trip } | Trip
}

/** Creates a trip and returns it, so you can go straight to its page. */
export function useCreateTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (trip: NewTrip): Promise<Trip> => {
      const res = await apiFetch<CreateTripResponse>('/api/trips', {
        method: 'POST',
        body: JSON.stringify(trip),
      })
      return 'data' in res.data ? res.data.data : res.data
    },
    onSuccess: () => {
      // The trips list now has one more trip
      void queryClient.invalidateQueries({ queryKey: tripKeys.all })
    },
  })
}
