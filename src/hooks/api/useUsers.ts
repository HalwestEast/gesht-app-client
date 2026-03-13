import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export interface User {
  image: undefined
  username: string
  id: string
  name: string
  email: string
  createdAt: string
  isFollowing: boolean
}

export interface UsersResponse {
  success: true
  message: string
  data: {
    data: Array<User>
  }
}

/**
 * Fetch all user activity data.
 */
async function fetchUsers(): Promise<Array<User>> {
  const res = await apiFetch<UsersResponse>('/api/users/discover')
  return res.data.data
}

/**
 * React Query hook to fetch user list.
 */
export function useUsers() {
  return useQuery({
    queryKey: ['users', 'discover'],
    queryFn: fetchUsers,
    staleTime: 1000 * 60 * 5,
  })
}
