import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { tripKeys } from './QueryKeysFactory/TripKeys'
import { apiFetch } from '@/utils/apiClient'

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

/** GET /trips/:id/responsibilities */
export function useGetTripResponsibilities(tripId: string | number) {
  return useQuery({
    queryKey: [...tripKeys.detail(String(tripId)), 'responsibilities'],
    queryFn: async () => {
      const res = await apiFetch<{ data: Array<TripResponsibility> }>(
        `/api/trips/${tripId}/responsibilities`,
      )
      return res.data
    },
    enabled: !!tripId,
  })
}

/** POST /trips/:id/responsibilities */
export function useAssignResponsibility(tripId: string | number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      memberId,
      responsibility,
      notes,
    }: {
      memberId: string
      responsibility: ResponsibilityType
      notes?: string
    }) => {
      return apiFetch<{ data: TripResponsibility }>(
        `/api/trips/${tripId}/responsibilities`,
        {
          method: 'POST',
          body: JSON.stringify({ memberId, responsibility, notes }),
        },
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...tripKeys.detail(String(tripId)), 'responsibilities'],
      })
    },
  })
}

/** PATCH /trips/:id/responsibilities/:responsibilityId */
export function useUpdateResponsibility(tripId: string | number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      responsibilityId,
      notes,
    }: {
      responsibilityId: number
      notes: string | null
    }) => {
      return apiFetch<{ data: TripResponsibility }>(
        `/api/trips/${tripId}/responsibilities/${responsibilityId}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ notes }),
        },
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...tripKeys.detail(String(tripId)), 'responsibilities'],
      })
    },
  })
}

/** DELETE /trips/:id/responsibilities/:responsibilityId */
export function useRemoveResponsibility(tripId: string | number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ responsibilityId }: { responsibilityId: number }) => {
      return apiFetch(
        `/api/trips/${tripId}/responsibilities/${responsibilityId}`,
        { method: 'DELETE' },
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...tripKeys.detail(String(tripId)), 'responsibilities'],
      })
    },
  })
}
