import { queryOptions } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export interface Actor {
  id: number
  name: string
}

export interface Activity {
  id: number
  recipientId: number
  actorId: number
  type: string
  entityType: string
  entityId: number
  isRead: boolean
  createdAt: string
  actor: Actor
  entity?: any | null
}

interface ActivityResponse {
  success: boolean
  message: string
  data: Array<Activity>
}

/**
 * Fetch all user activity data.
 */
async function fetchActivity(): Promise<Array<Activity>> {
  const res = await apiFetch<ActivityResponse>('/api/notifications')
  return res.data
}

/**
 * queryOptions to fetch user activity list.
 */
export function getActivityQueryOptions() {
  return queryOptions({
    queryKey: ['activity'],
    queryFn: fetchActivity,
    staleTime: 1000 * 60 * 5,
  })
}
