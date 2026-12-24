import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

interface SendInviteParams {
  tripId: number
  /** The user's id (search results give it as a string) */
  invitedUserId: number | string
}

interface SendInviteResponse {
  success: boolean
  data: {
    id: number
    tripId: number
    invitedUserId: number
    status: 'pending'
  }
}

/**
 * Send an invite to a user for a trip
 */
export function useSendInvite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ tripId, invitedUserId }: SendInviteParams) => {
      return apiFetch<SendInviteResponse>(`/api/trips/${tripId}/invite`, {
        method: 'POST',
        body: JSON.stringify({ invitedUserId }),
      })
    },

    onMutate: async ({ tripId }) => {
      // Cancel outgoing refetches for this trip
      await queryClient.cancelQueries({ queryKey: ['trips', tripId] })

      const previousTrip = queryClient.getQueryData(['trips', tripId])

      return { previousTrip }
    },

    onError: (_err, { tripId }, context) => {
      // Rollback if needed
      if (context?.previousTrip) {
        queryClient.setQueryData(['trips', tripId], context.previousTrip)
      }
    },

    onSuccess: (_data, { tripId }) => {
      // Refresh trip + invites
      queryClient.invalidateQueries({ queryKey: ['trips', tripId] })
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      queryClient.invalidateQueries({ queryKey: ['tripInvites', tripId] })
    },
  })
}
