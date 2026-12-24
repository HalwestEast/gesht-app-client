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
      // The trip's card in the list may show this photo as its cover
      queryClient.invalidateQueries({ queryKey: tripKeys.list() })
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
      // The trip's card in the list may show this photo as its cover
      queryClient.invalidateQueries({ queryKey: tripKeys.list() })
    },
  })
}
