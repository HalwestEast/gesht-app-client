import { queryOptions } from '@tanstack/react-query'
import { apiFetch } from '@/utils/apiClient'

export interface TripUser {
  avatarUrl: undefined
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
}

export interface Trip {
  id: number
  tripId: number
  tripName: string
  /** The first photo added to the trip, or null. It's the trip's cover. */
  coverImage: string | null
  description: string
  destination: string
  startDate: string | null
  endDate: string | null
  createdBy: number
  createdAt: string
  members: Array<TripMember>
  isInDiary: boolean
  diaryId: number
  status: string
}

export interface TripsResponse {
  success: boolean
  message: string
  data: Array<Trip>
}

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
