import { useMutation, useQueryClient } from '@tanstack/react-query'
import { userSearchKeys } from './useUserSearch'
import type { QueryClient } from '@tanstack/react-query'
import type { Follow } from './useFollowing'
import type { UserSearchResponse } from './useUserSearch'
import { apiFetch } from '@/utils/apiClient'

/**
 * After a follow/unfollow: flip the button in every cached search result
 * (no refetch needed) and refresh profile pages, so they all agree.
 */
function syncFollowState(
  queryClient: QueryClient,
  userId: string,
  isFollowing: boolean,
) {
  queryClient.setQueriesData<UserSearchResponse>(
    { queryKey: userSearchKeys.all },
    (old) =>
      old && {
        ...old,
        users: old.users.map((u) =>
          u.id === userId ? { ...u, isFollowing } : u,
        ),
      },
  )
  queryClient.invalidateQueries({ queryKey: ['users', 'profile'] })
}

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

      syncFollowState(queryClient, followUserId, true)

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

      syncFollowState(queryClient, unfollowUserId, false)

      options?.onSuccess?.(data, unfollowUserId)
    },
  })
}
