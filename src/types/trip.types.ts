export interface TripUser {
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
  title: string
  description: string
  destination: string
  startDate: string | null
  endDate: string | null
  createdBy: number
  createdAt: string
  members: Array<TripMember>
}

export interface TripsResponse {
  success: boolean
  message: string
  data: Array<Trip>
}
