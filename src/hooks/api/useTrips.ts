import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'
import type { Trip, TripsResponse } from '@/types/trip.types'

async function fetchTrips(): Promise<Array<Trip>> {
  const res = await apiFetch<TripsResponse>('/api/trips')
  return res.data
}

export function useTrips() {
  return useQuery({
    queryKey: ['trips'],
    queryFn: fetchTrips,
    staleTime: 1000 * 60 * 5,
  })
}
