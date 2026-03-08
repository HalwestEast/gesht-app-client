import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripKeys } from './QueryKeysFactory/TripKeys'
import { apiFetch } from '@/utils/apiClient'

/**
 * Invite Response
 */
export function useInviteResponse() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      inviteId,
      response,
    }: {
      inviteId: number
      response: 'accepted' | 'rejected'
    }) => {
      return apiFetch<{ data: { entityId: string } }>(
        `/api/invites/${inviteId}/respond`,
        {
          method: 'POST',
          body: JSON.stringify({ status: response }),
        },
      )
    },
    onSuccess: ({ data }) => {
      if (data.entityId) {
        queryClient.invalidateQueries({
          queryKey: tripKeys.detail(data.entityId),
        })
      }
      queryClient.invalidateQueries({ queryKey: tripKeys.list() })
      queryClient.invalidateQueries({ queryKey: ['activity'] })
    },
  })
}
