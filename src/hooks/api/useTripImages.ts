import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export function useAddTripImage(tripId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (url: string) => {
      return apiFetch(`/api/trips/${tripId}/images`, {
        method: 'POST',
        body: JSON.stringify({ url }),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips', String(tripId)] })
    },
  })
}

export function useDeleteTripImage(tripId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (imageId: number) => {
      return apiFetch(`/api/trips/${tripId}/images/${imageId}`, {
        method: 'DELETE',
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips', String(tripId)] })
    },
  })
}
