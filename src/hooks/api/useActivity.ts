import { queryOptions } from '@tanstack/react-query'
import type { Notification } from '@/types/notifications.types'
import { apiFetch } from '@/utils/apiClient'

interface ActivityResponse {
  success: boolean
  message: string
  data: Array<Notification>
}

async function fetchActivity(): Promise<Array<Notification>> {
  const res = await apiFetch<ActivityResponse>('/api/notifications')
  return res.data
}

export function getActivityQueryOptions() {
  return queryOptions({
    queryKey: ['activity'],
    queryFn: fetchActivity,
    staleTime: 1000 * 60 * 5,
  })
}
