import {
  partialMatchKey,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Query, QueryClient, QueryKey } from '@tanstack/react-query'
import { ApiError } from '@/utils/apiClient'

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** The cached data a change touches (see useOptimisticMutation) */
      affects?: Array<QueryKey>
    }
  }
}

interface OptimisticMutationOptions<TVariables, TData> {
  /** Sends the change to the server */
  mutationFn: (variables: TVariables) => Promise<TData>
  /** The cached data this change touches. It's loaded again at the end. */
  affects: Array<QueryKey>
  /**
   * Shows the change, by changing the cached data. Returns a function that
   * takes only this change back: others may have come after it.
   */
  apply: (queryClient: QueryClient, variables: TVariables) => () => void
  /** What to say when it didn't work, e.g. "Couldn't save the note" */
  errorMessage: string | ((variables: TVariables) => string)
  /** Changes with the same scope are sent one after the other, in order */
  scope?: string
  /** The server said yes, e.g. to swap a temporary id for the real one */
  onSuccess?: (data: TData, variables: TVariables) => void
}

/**
 * A change you see right away, before the server has answered ("optimistic").
 *
 *  1. `apply` changes the cached data, so the screen changes at once.
 *  2. `mutationFn` sends the change to the server.
 *  3. If that fails, the change is taken back and a message says so.
 *  4. Either way the data is loaded again, so you always end up seeing what
 *     the server really has.
 *
 * To do something in a component when it fails, like opening a form again, pass
 * `onError` to `mutate()`. It only runs while that component is on the page.
 */
export function useOptimisticMutation<TVariables = void, TData = unknown>({
  mutationFn,
  affects,
  apply,
  errorMessage,
  scope,
  onSuccess,
}: OptimisticMutationOptions<TVariables, TData>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (variables: TVariables) => mutationFn(variables),
    meta: { affects },
    scope: scope === undefined ? undefined : { id: scope },

    onMutate: async (variables) => {
      // An answer that's already on its way doesn't know about this change, and
      // would take it off the screen again
      await Promise.all(
        affects.map((queryKey) =>
          queryClient.cancelQueries({ queryKey, predicate: hasData }),
        ),
      )
      return { undo: apply(queryClient, variables) }
    },

    onSuccess: (data, variables) => onSuccess?.(data, variables),

    onError: (error, variables, context) => {
      context?.undo()
      showError(
        typeof errorMessage === 'string'
          ? errorMessage
          : errorMessage(variables),
        error,
      )
    },

    onSettled: () => refresh(queryClient, affects),
  })
}

/** Data that is loading for the first time has nothing to change yet */
const hasData = (query: Query) => query.state.data !== undefined

/**
 * Loads the data again that a change touched, except what another change is
 * still working on: the answer could be from before that one, and undo it on
 * the screen. That other change will load it when it's done.
 */
function refresh(queryClient: QueryClient, affects: Array<QueryKey>) {
  const running = queryClient.getMutationCache().findAll({ status: 'pending' })

  for (const queryKey of affects) {
    void queryClient.invalidateQueries({
      queryKey,
      predicate: (query) =>
        running.filter((mutation) =>
          mutation.meta?.affects?.some((key) =>
            partialMatchKey(query.queryKey, key),
          ),
        ).length <= 1, // The change that has just finished still counts
    })
  }
}

/** "Couldn't save the note", with the reason if the server gave a useful one */
export function showError(message: string, error: unknown) {
  // From 500 on, something broke on the server. Its text says nothing new.
  const reason =
    error instanceof ApiError && error.status < 500 ? error.message : undefined

  toast.error(reason ? message : `${message}. Try again.`, {
    description: reason,
  })
}
