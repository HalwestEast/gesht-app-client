import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export interface PublicProfile {
  id: string
  name: string
  username: string
  displayUsername: string | null
  image: string | null
  bio: string | null
  location: string | null
  createdAt: string
  /** How many trips are in their diary */
  tripCount: number
  isFollowing: boolean
  isOwnProfile: boolean
}

interface ProfileResponse {
  success: boolean
  message: string
  data: PublicProfile
}

export function useUserProfile(username: string) {
  return useQuery<PublicProfile>({
    queryKey: ['users', 'profile', username],
    queryFn: async () => {
      const res = await apiFetch<ProfileResponse>(
        `/api/users/${username}/profile`,
      )
      return res.data
    },
    staleTime: 1000 * 60 * 5,
    enabled: !!username,
  })
}
