import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

interface DeleteDiaryEntryParams {
  diaryId: number
  tripId?: number
}

interface DeleteDiaryEntryResponse {
  success: boolean
  message: string
  data: {
    message: string
  }
}

/**
 * Delete a diary entry
 */
export function useDeleteDiaryEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ diaryId }: DeleteDiaryEntryParams) => {
      return apiFetch<DeleteDiaryEntryResponse>(`/api/trips/diary/${diaryId}`, {
        method: 'DELETE',
      })
    },
    onMutate: async ({ diaryId, tripId }) => {
      await queryClient.cancelQueries({ queryKey: ['diary', diaryId] })
      if (tripId) {
        await queryClient.cancelQueries({
          queryKey: ['trips', tripId, 'diary'],
        })
      }

      const previousEntry = queryClient.getQueryData(['diary', diaryId])
      const previousTripDiary = tripId
        ? queryClient.getQueryData(['trips', tripId, 'diary'])
        : undefined

      return { previousEntry, previousTripDiary }
    },
    onError: (_err, { diaryId, tripId }, context) => {
      if (context?.previousEntry) {
        queryClient.setQueryData(['diary', diaryId], context.previousEntry)
      }
      if (tripId && context?.previousTripDiary) {
        queryClient.setQueryData(
          ['trips', tripId, 'diary'],
          context.previousTripDiary,
        )
      }
    },
    onSuccess: (_data, { diaryId, tripId }) => {
      queryClient.invalidateQueries({ queryKey: ['diary', diaryId] })
      queryClient.invalidateQueries({ queryKey: ['trips-diary'] })
      // Your profile shows how many trips are in your diary
      queryClient.invalidateQueries({ queryKey: ['users', 'profile'] })
      if (tripId) {
        queryClient.invalidateQueries({ queryKey: ['trips', tripId, 'diary'] })
      }
    },
  })
}
