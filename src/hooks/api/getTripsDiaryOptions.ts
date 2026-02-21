import { queryOptions } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'
import type { Trip, TripsResponse } from '@/types/trip.types'

/**
 * Fetch trips diary data.
 */
async function fetchTripsDiary(): Promise<Array<Trip>> {
  const res = await apiFetch<TripsResponse>('/api/trips/diary')
  return res.data
}

/**
 * queryOptions to fetch user activity list.
 */
export function getTripDiaryOptions() {
  return queryOptions({
    queryKey: ['trips-diary'],
    queryFn: fetchTripsDiary,
    staleTime: 1000 * 60 * 5,
  })
}
