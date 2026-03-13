import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export function useFollowUser(options?: {
  onSuccess?: (data: any, id: string) => void
}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (followUserId: string) => {
      return apiFetch('/api/users/follow', {
        method: 'POST',
        body: JSON.stringify({ followUserId }),
      })
    },
    onSuccess: (data, followUserId) => {
      queryClient.setQueryData<any>(
        ['users', 'discover'],
        (oldData: Array<any>) => {
          if (!oldData) return oldData
          return oldData.map((user: any) =>
            user.id === followUserId ? { ...user, isFollowing: true } : user,
          )
        },
      )
      options?.onSuccess?.(data, followUserId)
    },
  })
}

export function useUnfollowUser(options?: {
  onSuccess?: (data: any, id: string) => void
}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (unfollowUserId: string) => {
      return apiFetch('/api/users/unfollow', {
        method: 'DELETE',
        body: JSON.stringify({ unfollowUserId: String(unfollowUserId) }),
      })
    },
    onSuccess: (data, unfollowUserId) => {
      queryClient.setQueryData<any>(
        ['users', 'discover'],
        (oldData: Array<any>) => {
          if (!oldData) return oldData
          return oldData.map((user: any) =>
            user.id === unfollowUserId ? { ...user, isFollowing: false } : user,
          )
        },
      )
      options?.onSuccess?.(data, unfollowUserId)
    },
  })
}
