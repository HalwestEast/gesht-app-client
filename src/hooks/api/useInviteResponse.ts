import { useMutation, useQueryClient } from '@tanstack/react-query'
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
      return apiFetch(`/api/invites/${inviteId}/respond`, {
        method: 'POST',
        body: JSON.stringify({ status: response }),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity'] })
    },
  })
}
