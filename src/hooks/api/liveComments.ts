import { getTripCommentsQueryOptions } from './commentsQueryOptions'
import type { QueryClient } from '@tanstack/react-query'
import type { TripComment } from './commentsQueryOptions'
import type { LiveCommentEvent } from '@/lib/liveNotifications'

/** The comment list after `event`. The same event twice changes nothing. */
function applyEvent(
  comments: Array<TripComment>,
  event: LiveCommentEvent,
): Array<TripComment> {
  const { type, data } = event

  if (type === 'comment.deleted') {
    return comments.filter((comment) => comment.id !== data.id)
  }

  if (comments.some((comment) => comment.id === data.id)) {
    return comments.map((comment) =>
      // Events can arrive out of order, so never go back to an older version
      comment.id === data.id &&
      (data.updatedAt ?? '') >= (comment.updatedAt ?? '')
        ? data
        : comment,
    )
  }

  return type === 'comment.created' ? [...comments, data] : comments
}

/**
 * Updates a trip's cached comments when one is added, edited or deleted, so
 * an open comments section changes by itself. Does nothing for trips whose
 * comments haven't been loaded: they are fetched when you open them.
 */
export async function applyLiveCommentEvent(
  queryClient: QueryClient,
  event: LiveCommentEvent,
) {
  const { queryKey } = getTripCommentsQueryOptions(event.data.tripId)

  // A request already on its way may have been answered before this change,
  // and would then overwrite it. Start that request again instead.
  if (queryClient.isFetching({ queryKey, exact: true }) > 0) {
    await queryClient.cancelQueries({ queryKey, exact: true })
    await queryClient.invalidateQueries({ queryKey, exact: true })
    return
  }

  queryClient.setQueryData(
    queryKey,
    (comments) => comments && applyEvent(comments, event),
  )
}
