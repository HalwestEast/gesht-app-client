import { mutationOptions, queryOptions } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

/* -------------------- */
/* Types */
/* -------------------- */

export interface CommentAuthor {
  id: string
  name?: string
  image?: string | null
}

export interface CommentMention {
  id: number
  userId: string
}

export interface TripComment {
  id: number
  tripId: number
  content: string
  authorId: string
  createdAt: string
  updatedAt?: string
  author?: CommentAuthor
  mentions?: Array<CommentMention>
}

export interface CommentsResponse {
  success: boolean
  data: Array<TripComment>
}

export interface CommentResponse {
  success: boolean
  data: TripComment
}

/* -------------------- */
/* Fetch Trip Comments */
/* -------------------- */

async function fetchTripComments(tripId: number): Promise<Array<TripComment>> {
  const res = await apiFetch<CommentsResponse>(`/api/trips/${tripId}/comments`)

  return res.data
}

export function getTripCommentsQueryOptions(tripId: number) {
  return queryOptions({
    queryKey: ['trip-comments', tripId],
    queryFn: () => fetchTripComments(tripId),
    staleTime: 1000 * 60 * 2,
  })
}

/* -------------------- */
/* Create Comment */
/* -------------------- */

interface CreateCommentInput {
  tripId: number
  content: string
}

async function createTripComment({
  tripId,
  content,
}: CreateCommentInput): Promise<TripComment> {
  const res = await apiFetch<CommentResponse>(`/api/trips/${tripId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  })

  return res.data
}

export function createTripCommentMutationOptions() {
  return mutationOptions({
    mutationFn: createTripComment,
  })
}

/* -------------------- */
/* Update Comment */
/* -------------------- */

interface UpdateCommentInput {
  commentId: number
  content: string
  tripId: number
}

async function updateTripComment({
  commentId,
  content,
  tripId,
}: UpdateCommentInput): Promise<TripComment> {
  const res = await apiFetch<CommentResponse>(
    `/api/trips/${tripId}/comments/${commentId}`,
    {
      method: 'PUT',
      body: JSON.stringify({ content }),
    },
  )

  return res.data
}

export function updateTripCommentMutationOptions() {
  return mutationOptions({
    mutationFn: updateTripComment,
  })
}

/* -------------------- */
/* Delete Comment */
/* -------------------- */

interface DeleteCommentInput {
  commentId: number
  tripId: number
}

async function deleteTripComment({
  commentId,
  tripId,
}: DeleteCommentInput): Promise<void> {
  await apiFetch(`/api/trips/${tripId}/comments/${commentId}`, {
    method: 'DELETE',
  })
}

export function deleteTripCommentMutationOptions() {
  return mutationOptions({
    mutationFn: deleteTripComment,
  })
}
