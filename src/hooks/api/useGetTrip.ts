import { queryOptions } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export interface TripUser {
  image: string | undefined
  id: number
  name: string
  email: string
  password?: string
  createdAt: string
}

export interface TripMember {
  id: number
  role: 'admin' | 'member'
  user: TripUser
  rating: number
}

export interface Trip {
  images: Array<never>
  id: number
  title: string
  description: string
  startDate: string | null
  endDate: string | null
  createdBy: number
  createdAt: string
  status: string
  destination: string
  members: Array<TripMember>
  isInDiary: boolean
  diaryId: number
}

export interface TripsResponse {
  success: boolean
  message: string
  data: Array<Trip>
}

export interface TripResponse {
  success: boolean
  message: string
  data: Trip
}

export const tripKeys = {
  all: ['trips'] as const,
  lists: () => [...tripKeys.all, 'list'] as const,
  list: () => [...tripKeys.lists()] as const,
  details: () => [...tripKeys.all, 'detail'] as const,
  detail: (id: string) => [...tripKeys.details(), id] as const,
}

async function fetchTrips(): Promise<Array<Trip>> {
  const res = await apiFetch<TripsResponse>('/api/trips/')
  return res.data
}

async function fetchTrip(id: string): Promise<Trip> {
  const res = await apiFetch<TripResponse>(`/api/trips/${id}`)
  return res.data
}

export function useGetTripsQueryOptions() {
  return queryOptions({
    queryKey: tripKeys.list(),
    queryFn: fetchTrips,
    staleTime: 1000 * 60 * 5,
  })
}

export function useGetTripByIdQueryOptions(id: string) {
  return queryOptions({
    queryKey: tripKeys.detail(id),
    queryFn: () => fetchTrip(id),
    staleTime: 1000 * 60 * 5,
    enabled: !!id,
  })
}
