import { queryOptions } from '@tanstack/react-query'
import { tripKeys } from './QueryKeysFactory/TripKeys'
import { useOptimisticMutation } from './useOptimisticMutation'
import { ApiError, apiFetch } from '@/utils/apiClient'

export type ResponsibilityType =
  | 'driver'
  | 'navigator'
  | 'housing'
  | 'meal_planner'
  | 'cooking'
  | 'groceries'
  | 'budget_tracker'
  | 'expense_splitter'
  | 'trip_organizer'
  | 'itinerary_planner'
  | 'activity_booker'
  | 'photographer'
  | 'group_communicator'
  | 'other'

export interface TripResponsibility {
  id: number
  tripId: number
  userId: string
  responsibility: ResponsibilityType
  notes: string | null
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    image: string | null
  }
}

/** How long a note can be. The API has the same limit. */
export const MAX_NOTE_LENGTH = 500

/** GET /trips/:id/responsibilities */
export function getTripResponsibilitiesOptions(tripId: string | number) {
  return queryOptions({
    queryKey: tripKeys.responsibilities(String(tripId)),
    queryFn: async () => {
      const res = await apiFetch<{ data: Array<TripResponsibility> }>(
        `/api/trips/${tripId}/responsibilities`,
      )
      return res.data
    },
    staleTime: 1000 * 30,
  })
}

/** One role of one person in a trip */
interface PersonRole {
  tripId: string | number
  person: TripResponsibility['user']
  responsibility: ResponsibilityType
}

/** The API answers a change with the role, but without the person */
interface SavedRoleResponse {
  data: { data: Omit<TripResponsibility, 'user'> }
}

/** The id of a role that shows already, but isn't saved yet */
const NOT_SAVED = -1

/** The ids of roles that were added here. A page still showing one as not saved
 *  finds its real id here, for example when you add a role and remove it at once. */
const savedIds = new Map<string, number>()

/** Notes of roles that were taken away here. Give the role back, and its note is
 *  back too. */
const removedNotes = new Map<string, string>()

/** What the three hooks below have in common */
function getPersonRole({ tripId, person, responsibility }: PersonRole) {
  const queryKey = getTripResponsibilitiesOptions(tripId).queryKey
  const key = `role:${tripId}:${person.id}:${responsibility}`

  return {
    key,
    queryKey,
    isThisRole: (role: TripResponsibility) =>
      role.userId === person.id && role.responsibility === responsibility,
    /** Undefined when the role was never saved */
    getId: (role: TripResponsibility) =>
      role.id === NOT_SAVED ? savedIds.get(key) : role.id,
    shared: {
      affects: [queryKey],
      // One at a time for the same role, all at once for different ones
      scope: key,
    },
  }
}

/** POST /trips/:id/responsibilities */
export function useAssignResponsibility(personRole: PersonRole) {
  const { tripId, person, responsibility } = personRole
  const { key, queryKey, isThisRole, shared } = getPersonRole(personRole)

  return useOptimisticMutation({
    ...shared,
    errorMessage: "Couldn't add the role",

    apply: (queryClient) => {
      const role: TripResponsibility = {
        id: NOT_SAVED,
        tripId: Number(tripId),
        userId: person.id,
        responsibility,
        notes: removedNotes.get(key) ?? null,
        createdAt: new Date().toISOString(),
        user: person,
      }
      queryClient.setQueryData(
        queryKey,
        (roles) => roles && [...roles.filter((r) => !isThisRole(r)), role],
      )
      return () =>
        queryClient.setQueryData(queryKey, (roles) =>
          roles?.filter((r) => !(isThisRole(r) && r.id === NOT_SAVED)),
        )
    },

    mutationFn: async () => {
      savedIds.delete(key)
      try {
        const res = await apiFetch<SavedRoleResponse>(
          `/api/trips/${tripId}/responsibilities`,
          {
            method: 'POST',
            body: JSON.stringify({
              memberId: person.id,
              responsibility,
              notes: removedNotes.get(key),
            }),
          },
        )
        savedIds.set(key, res.data.data.id)
      } catch (error) {
        // Someone else gave them this role a moment ago. That's fine too.
        if (error instanceof ApiError && error.status === 409) return
        throw error
      }
    },
  })
}

/** PATCH /trips/:id/responsibilities/:responsibilityId */
export function useUpdateResponsibility(personRole: PersonRole) {
  const { tripId } = personRole
  const { queryKey, isThisRole, getId, shared } = getPersonRole(personRole)

  return useOptimisticMutation<{
    role: TripResponsibility
    notes: string | null
  }>({
    ...shared,
    errorMessage: "Couldn't save the note",

    apply: (queryClient, { role, notes }) => {
      const setNotes = (value: string | null) =>
        queryClient.setQueryData(queryKey, (roles) =>
          roles?.map((r) => (isThisRole(r) ? { ...r, notes: value } : r)),
        )
      setNotes(notes)
      return () => setNotes(role.notes)
    },

    mutationFn: async ({ role, notes }) => {
      const id = getId(role)
      // The role itself couldn't be added, and a message has said so
      if (id === undefined) return
      await apiFetch<SavedRoleResponse>(
        `/api/trips/${tripId}/responsibilities/${id}`,
        { method: 'PATCH', body: JSON.stringify({ notes }) },
      )
    },
  })
}

/** DELETE /trips/:id/responsibilities/:responsibilityId */
export function useRemoveResponsibility(personRole: PersonRole) {
  const { tripId } = personRole
  const { key, queryKey, isThisRole, getId, shared } = getPersonRole(personRole)

  return useOptimisticMutation<TripResponsibility>({
    ...shared,
    errorMessage: "Couldn't remove the role",

    apply: (queryClient, role) => {
      if (role.notes) removedNotes.set(key, role.notes)
      else removedNotes.delete(key)

      queryClient.setQueryData(queryKey, (roles) =>
        roles?.filter((r) => !isThisRole(r)),
      )
      return () =>
        queryClient.setQueryData(queryKey, (roles) =>
          roles?.some(isThisRole) ? roles : roles && [...roles, role],
        )
    },

    mutationFn: async (role) => {
      const id = getId(role)
      // It was never saved, so there's nothing to remove
      if (id === undefined) return
      try {
        await apiFetch(`/api/trips/${tripId}/responsibilities/${id}`, {
          method: 'DELETE',
        })
      } catch (error) {
        // Someone else removed it a moment ago. That's fine too.
        if (error instanceof ApiError && error.status === 404) return
        throw error
      }
    },
  })
}
