import { queryOptions } from '@tanstack/react-query'
import { tripKeys } from './QueryKeysFactory/TripKeys'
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
  /** The first photo added to the trip, or null. It's the trip's cover. */
  coverImage: string | null
  id: number
  title: string
  description: string
  startDate: string | null
  endDate: string | null
  createdBy: number
  createdAt: string
  status: string
  destination: string
  /** The map pin, in degrees: both set, or both null when there is none */
  destinationLat: number | null
  destinationLng: number | null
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

async function fetchTrips(): Promise<Array<Trip>> {
  const res = await apiFetch<TripsResponse>('/api/trips')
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
