import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripKeys } from './QueryKeysFactory/TripKeys'
import { apiFetch } from '@/utils/apiClient'

export function useAddTripImage(tripId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (url: string) => {
      return apiFetch(`/api/trips/${tripId}/images`, {
        method: 'POST',
        body: JSON.stringify({ url }),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tripKeys.detail(tripId) })
      // It may be the trip's cover, on its card and in the diary
      queryClient.invalidateQueries({ queryKey: tripKeys.list() })
      queryClient.invalidateQueries({ queryKey: ['trips-diary'] })
    },
  })
}

export function useDeleteTripImage(tripId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (imageId: string) => {
      return apiFetch(`/api/trips/${tripId}/images/${imageId}`, {
        method: 'DELETE',
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tripKeys.detail(tripId) })
      // It may be the trip's cover, on its card and in the diary
      queryClient.invalidateQueries({ queryKey: tripKeys.list() })
      queryClient.invalidateQueries({ queryKey: ['trips-diary'] })
    },
  })
}
