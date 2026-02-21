import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export interface User {
  id: number
  name: string
  email: string
  avatar?: string
}

export interface InviteUsersResponse {
  success: true
  message: string
  data: Array<User>
}

/**
 * Fetch users that can be invited to a specific trip.
 */
async function fetchInviteUsers(tripId: number): Promise<Array<User>> {
  const res = await apiFetch<InviteUsersResponse>(
    `/api/trips/${tripId}/invite-users`,
  )
  return res.data // Extract the data array from the response
}

/**
 * React Query hook to fetch invitable users for a trip.
 */
export function useGetInviteUsers(tripId: number) {
  return useQuery({
    queryKey: ['trips', tripId, 'invite-users'],
    queryFn: () => fetchInviteUsers(tripId),
    staleTime: 1000 * 60 * 2,
    enabled: !!tripId,
  })
}
