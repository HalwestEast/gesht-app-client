import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

/**
 * Remove Trip (for completed trips - removes from user's feed)
 */
export function useRemoveTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (tripId: number) => {
      return apiFetch(`/api/trips/${tripId}/remove`, {
        method: 'POST',
      })
    },
    onMutate: async (tripId) => {
      await queryClient.cancelQueries({ queryKey: ['trips', String(tripId)] })
      queryClient.removeQueries({ queryKey: ['trips', String(tripId)] })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })
}

/**
 * Delete Trip (for non-completed trips only)
 */
export function useDeleteTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (tripId: number) => {
      return apiFetch(`/api/trips/${tripId}`, {
        method: 'DELETE',
      })
    },
    onMutate: async (tripId) => {
      await queryClient.cancelQueries({ queryKey: ['trips', String(tripId)] })
      queryClient.removeQueries({ queryKey: ['trips', String(tripId)] })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })
}
