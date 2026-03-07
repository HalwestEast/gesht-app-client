import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export interface FollowingUser {
  id: string
  name: string
  email: string
  image: string
  username: string
}

export interface Follow {
  id: number
  followerId: number
  followingId: number
  createdAt: string
  followingUser: FollowingUser
}

export interface FollowsResponse {
  success: boolean
  message: string
  data: Array<Follow>
}

/**
 * Get users the current user is following
 */
export function useFollowing() {
  return useQuery<Array<Follow>>({
    queryKey: ['users', 'following'],
    queryFn: async () => {
      const res = await apiFetch<FollowsResponse>('/api/users/following')
      return res.data
    },
    staleTime: 1000 * 60 * 5,
  })
}
