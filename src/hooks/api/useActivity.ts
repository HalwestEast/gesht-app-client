import { infiniteQueryOptions, useInfiniteQuery } from '@tanstack/react-query'
import type { Notification } from '@/types/notifications.types'
import { apiFetch } from '@/utils/apiClient'

const ACTIVITY_LIMIT = 20

interface PaginationMeta {
  nextCursor: string | null
  count: number
  hasNextPage: boolean
}

interface ActivityResponse {
  success: boolean
  message: string
  data: {
    data: Array<Notification>
    pagination: PaginationMeta
  }
}

async function fetchActivity(cursor?: string): Promise<{
  data: Array<Notification>
  pagination: PaginationMeta
}> {
  const params = new URLSearchParams({ limit: String(ACTIVITY_LIMIT) })
  if (cursor) params.set('cursor', cursor)

  const res = await apiFetch<ActivityResponse>(
    `/api/notifications?${params.toString()}`,
  )
  return res.data
}

export function getActivityInfiniteQueryOptions() {
  return infiniteQueryOptions({
    queryKey: ['activity'],
    queryFn: ({ pageParam }) => fetchActivity(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
    staleTime: 1000 * 60 * 5,
  })
}

export function useActivityInfinite() {
  return useInfiniteQuery(getActivityInfiniteQueryOptions())
}
