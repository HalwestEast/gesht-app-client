import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

/**
 * Follow a user
 */
export function useFollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (followUserId: string) => {
      return apiFetch('/api/users/follow', {
        method: 'POST',
        body: JSON.stringify({ followUserId }),
      })
    },
    onSuccess: (_, followUserId) => {
      // Optimistically update user list cache
      queryClient.setQueryData<any>(
        ['users', 'discover'],
        (oldData: Array<any>) => {
          // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
          if (!oldData) return oldData
          return oldData.map((user: any) =>
            user.id === followUserId ? { ...user, isFollowing: true } : user,
          )
        },
      )
    },
  })
}

/**
 * Unfollow a user
 */
export function useUnfollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (unfollowUserId: string) => {
      return apiFetch('/api/users/unfollow', {
        method: 'DELETE',
        body: JSON.stringify({ unfollowUserId: String(unfollowUserId) }),
      })
    },
    onSuccess: (_, unfollowUserId) => {
      // Optimistically update user list cache
      queryClient.setQueryData<any>(
        ['users', 'discover'],
        (oldData: Array<any>) => {
          // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
          if (!oldData) return oldData
          return oldData.map((user: any) =>
            user.id === unfollowUserId ? { ...user, isFollowing: false } : user,
          )
        },
      )
    },
  })
}
