import { queryOptions } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export interface Tag {
  id: number
  name: string
  userId?: number
  createdAt?: string
}

export interface TagsResponse {
  success: boolean
  data: Array<Tag>
}

async function fetchTripTags(tripId: number): Promise<Array<Tag>> {
  const res = await apiFetch<TagsResponse>(`/api/trips/${tripId}/tags`)
  return res.data
}

export function getTripTagsQueryOptions(tripId: number) {
  return queryOptions({
    queryKey: ['trip-tags', tripId],
    queryFn: () => fetchTripTags(tripId),
    staleTime: 1000 * 60 * 5,
  })
}
