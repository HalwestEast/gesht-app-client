import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { applyLiveCommentEvent } from './liveComments'
import type { InfiniteData } from '@tanstack/react-query'
import type { ActivityPage } from './useActivity'
import type { Notification } from '@/types/notifications.types'
import { useAuth } from '@/context/AuthContext'
import { connectLiveNotifications } from '@/lib/liveNotifications'

const ACTIVITY_KEY = ['activity']

/** Puts a new notification at the top of the cached activity feed. */
function addToActivityFeed(
  feed: InfiniteData<ActivityPage>,
  notification: Notification,
): InfiniteData<ActivityPage> {
  if (feed.pages.length === 0) return feed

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
 * Keeps a live connection to the API open while someone is signed in, and
 * puts each new notification at the top of the activity feed the moment it
 * is created. The feed is also what lights the dot on the Activity tab (see
 * useHasUnreadActivity), so that dot appears straight away too.
 *
 * Trip comments arrive over the same connection (see liveComments.ts).
 *
 * Call it once, in the signed-in app layout (routes/(app)/route.tsx).
 */
export function useLiveNotifications() {
  const queryClient = useQueryClient()
  const userId = useAuth().session?.user.id

  useEffect(() => {
    if (!userId) return

    // Returns the function that closes the connection, which React calls on
    // sign-out (the layout unmounts) or when the signed-in user changes
    return connectLiveNotifications({
      onNotification: (notification) => {
        const feed =
          queryClient.getQueryData<InfiniteData<ActivityPage>>(ACTIVITY_KEY)

        // Reload the whole feed instead of adding to it when it hasn't loaded
        // yet, or when you were removed from a trip: the API then deleted
        // your other notifications about that trip, so they must go too
        if (!feed || notification.type === 'trip_member_removed') {
          void queryClient.invalidateQueries({ queryKey: ACTIVITY_KEY })
          return
        }

        queryClient.setQueryData(
          ACTIVITY_KEY,
          addToActivityFeed(feed, notification),
        )
      },

      onCommentEvent: (event) => {
        void applyLiveCommentEvent(queryClient, event)
      },

      // Whatever happened while we were disconnected was missed
      onReconnect: () => {
        void queryClient.invalidateQueries({ queryKey: ACTIVITY_KEY })
        void queryClient.invalidateQueries({ queryKey: ['trip-comments'] })
      },
    })
  }, [userId, queryClient])
}
