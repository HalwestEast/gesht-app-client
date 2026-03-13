import { useMutation } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export interface FoundUser {
  id: string
  name: string
  username: string
  image: string | null
  createdAt: string
  isFollowing: boolean
}

interface FindUserResponse {
  success: true
  message: string
  data: { data: FoundUser }
}

async function findUserByUsername(username: string): Promise<FoundUser> {
  const res = await apiFetch<FindUserResponse>(
    `/api/users/find?username=${encodeURIComponent(username)}`,
  )
  return res.data.data
}

export function useFindUserByUsername(options?: {
  onSuccess?: (user: FoundUser) => void
}) {
  return useMutation({
    mutationFn: findUserByUsername,
    onSuccess: options?.onSuccess,
  })
}
