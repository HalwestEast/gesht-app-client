import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InfiniteData } from '@tanstack/react-query'
import type { ActivityPage } from './useActivity'
import { apiFetch } from '@/utils/apiClient'

const ACTIVITY_KEY = ['activity']

/**
 * Sends the "mark as read" requests to the API. The backend marks one
 * notification at a time (PATCH /api/notifications/:id/read), so we send one
 * request per unread notification, all at once. If the backend ever gets a
 * "mark all as read" endpoint, this function is the only place to change.
 */
async function markNotificationsRead(ids: Array<number>): Promise<void> {
  await Promise.all(
    ids.map((id) =>
      apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' }),
    ),
  )
}

/**
 * Mark notifications as read. The feed updates straight away (the "New"
 * stickers disappear), and goes back if the request fails.
 */
export function useMarkNotificationsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markNotificationsRead,

    onMutate: async (ids) => {
      // Stop a refetch that is in flight from overwriting our update
      await queryClient.cancelQueries({ queryKey: ACTIVITY_KEY })
      const previous =
        queryClient.getQueryData<InfiniteData<ActivityPage>>(ACTIVITY_KEY)

      queryClient.setQueryData<InfiniteData<ActivityPage>>(
        ACTIVITY_KEY,
        (old) =>
          old && {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data.map((n) =>
                ids.includes(n.id) ? { ...n, isRead: true } : n,
              ),
            })),
          },
      )
      return { previous }
    },

    onError: (_error, _ids, context) => {
      if (context?.previous) {
        queryClient.setQueryData(ACTIVITY_KEY, context.previous)
      }
    },

    // Either way, fetch the real state from the server afterwards
    onSettled: () => queryClient.invalidateQueries({ queryKey: ACTIVITY_KEY }),
  })
}
