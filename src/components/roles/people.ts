import type { Trip } from '@/hooks/api/useGetTrip'
import type { TripResponsibility } from '@/hooks/api/Useresponsibilities'
import { RESPONSIBILITY_TYPES } from '@/config/Responsibilityconfig'

/** Someone in the trip, with what the role views need */
export type Person = TripResponsibility['user'] & {
  isCreator: boolean
  isYou: boolean
  /** Their stars for the trip. 0 means they gave none. */
  rating: number
}

/** The people in a trip */
export function getPeople(trip: Trip, currentUserId: string): Array<Person> {
  return trip.members.map(({ user, rating }) => ({
    id: String(user.id),
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    isCreator: String(user.id) === String(trip.createdBy),
    isYou: String(user.id) === currentUserId,
    rating: Number(rating) || 0,
  }))
}

/** The same order everywhere, so nothing moves around while you change roles */
export function sortRoles(
  roles: Array<TripResponsibility>,
): Array<TripResponsibility> {
  return [...roles].sort(
    (a, b) =>
      RESPONSIBILITY_TYPES.indexOf(a.responsibility) -
      RESPONSIBILITY_TYPES.indexOf(b.responsibility),
  )
}
