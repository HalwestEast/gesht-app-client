import { queryOptions } from '@tanstack/react-query'
import { tagKeys } from './QueryKeysFactory/TagKeys'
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

async function fetchTripTags(tripId: string): Promise<Array<Tag>> {
  const res = await apiFetch<TagsResponse>(`/api/trips/${tripId}/tags`)
  return res.data
}

export function getTripTagsQueryOptions(tripId: string) {
  return queryOptions({
    queryKey: tagKeys.tripTags(tripId),
    queryFn: () => fetchTripTags(tripId),
    staleTime: 1000 * 60 * 5,
  })
}
