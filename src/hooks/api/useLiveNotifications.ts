import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import type { InfiniteData } from '@tanstack/react-query'
import type { ActivityPage } from './useActivity'
import type { Notification } from '@/types/notifications.types'
import { describeNotification } from '@/components/notifications/registry'
import { useAuth } from '@/context/AuthContext'
import { connectLiveNotifications } from '@/lib/liveNotifications'

const ACTIVITY_KEY = ['activity']

/**
 * Puts a new notification at the top of the cached activity feed. If the feed
 * hasn't been loaded yet there's nothing to update: it will include the new
 * notification when it loads.
 */
function addToActivityFeed(
  feed: InfiniteData<ActivityPage> | undefined,
  notification: Notification,
): InfiniteData<ActivityPage> | undefined {
  if (!feed || feed.pages.length === 0) return feed

  const [firstPage, ...otherPages] = feed.pages
  if (firstPage.data.some((n) => n.id === notification.id)) return feed

  return {
    ...feed,
    pages: [
      { ...firstPage, data: [notification, ...firstPage.data] },
      ...otherPages,
    ],
  }
}

/**
 * Keeps a live connection to the API open while someone is signed in, so a
 * new notification shows up straight away: at the top of the activity feed,
 * and as a toast on every other page.
 *
 * Call it once, in the signed-in app layout (routes/(app)/route.tsx).
 */
export function useLiveNotifications() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const userId = useAuth().session?.user.id

  useEffect(() => {
    if (!userId) return

    // Returns the function that closes the connection, which React calls on
    // sign-out (the layout unmounts) or when the signed-in user changes
    return connectLiveNotifications({
      onNotification: (notification) => {
        queryClient.setQueryData<InfiniteData<ActivityPage>>(
          ACTIVITY_KEY,
          (feed) => addToActivityFeed(feed, notification),
        )

        // On the activity page the new row (with its "New" sticker) says it all
        if (router.state.location.pathname.startsWith('/activity')) return

        toast(describeNotification(notification), {
          action: {
            label: 'View',
            onClick: () => void router.navigate({ to: '/activity' }),
          },
        })
      },

      onReconnect: () => {
        void queryClient.invalidateQueries({ queryKey: ACTIVITY_KEY })
      },
    })
  }, [userId, queryClient, router])
}
