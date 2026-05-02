import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Follow } from './useFollowing'
import { apiFetch } from '@/utils/apiClient'

export function useFollowUser(options?: {
  onSuccess?: (data: any, id: string) => void
}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (followUserId: string) => {
      return apiFetch<{ data: Follow }>('/api/users/follow', {
        method: 'POST',
        body: JSON.stringify({ followUserId }),
      })
    },
    onSuccess: (data, followUserId) => {
      // Update discover list
      queryClient.setQueryData<any[]>(['users', 'discover'], (oldData) => {
        if (!oldData) return oldData
        return oldData.map((user) =>
          user.id === followUserId ? { ...user, isFollowing: true } : user,
        )
      })

      // Add to following list
      queryClient.setQueryData<Follow[]>(['users', 'following'], (oldData) => {
        if (!oldData) return oldData
        const alreadyFollowing = oldData.some(
          (f) => f.followingUser.id === followUserId,
        )
        if (alreadyFollowing) return oldData
        // Append the new follow record returned by the API
        return data?.data ? [...oldData, data.data] : oldData
      })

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
      // Update discover list
      queryClient.setQueryData<any[]>(['users', 'discover'], (oldData) => {
        if (!oldData) return oldData
        return oldData.map((user) =>
          user.id === unfollowUserId ? { ...user, isFollowing: false } : user,
        )
      })

      // Remove from following list
      queryClient.setQueryData<Follow[]>(['users', 'following'], (oldData) => {
        if (!oldData) return oldData
        return oldData.filter((f) => f.followingUser.id !== unfollowUserId)
      })

      options?.onSuccess?.(data, unfollowUserId)
    },
  })
}
