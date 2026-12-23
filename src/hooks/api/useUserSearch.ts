import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { apiFetch } from '@/utils/apiClient'

/** One person in the results of GET /api/users/search. Never includes an email. */
export interface UserSearchResult {
  id: string
  name: string
  /** Always set: the server leaves out users without a username. */
  username: string
  displayUsername: string | null
  image: string | null
  isFollowing: boolean
}

/** The `data` part of the search response (and what useUserSearch returns). */
export interface UserSearchResponse {
  users: Array<UserSearchResult>
  /** True when more people matched than were returned. */
  hasMore: boolean
}

interface SearchUsersApiResponse {
  success: boolean
  message: string
  data: UserSearchResponse
}

export const SEARCH_RESULTS_LIMIT = 20
const SEARCH_DEBOUNCE_MS = 300

/**
 * Query keys for search results. Use `userSearchKeys.all` to update or
 * invalidate every cached search at once (e.g. after a follow).
 */
export const userSearchKeys = {
  all: ['users', 'search'] as const,
  text: (text: string) => [...userSearchKeys.all, text.toLowerCase()] as const,
}

/** Clean the text the same way the server does: trim, drop a leading "@", squeeze spaces. */
export function normalizeSearchText(text: string): string {
  return text.trim().replace(/^@+/, '').replace(/\s+/g, ' ')
}

/**
 * Search people by name or username as the user types.
 * Waits until typing pauses, sends no request for empty text, cancels
 * outdated requests, and keeps the previous results on screen while the
 * next ones load.
 */
export function useUserSearch(text: string) {
  const searchText = useDebouncedValue(
    normalizeSearchText(text),
    SEARCH_DEBOUNCE_MS,
  )

  const query = useQuery({
    queryKey: userSearchKeys.text(searchText),
    // `signal` lets TanStack Query cancel a request that is no longer needed
    queryFn: async ({ signal }) => {
      const res = await apiFetch<SearchUsersApiResponse>(
        `/api/users/search?q=${encodeURIComponent(searchText)}&limit=${SEARCH_RESULTS_LIMIT}`,
        { signal },
      )
      return res.data
    },
    enabled: searchText.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    // The default (3 retries with growing waits) would leave the page loading
    // for ~7 s before showing an error. One quick retry is enough here.
    retry: 1,
  })

  // `searchText` is the debounced text being searched for. While
  // `isPlaceholderData` is true, `data` still holds the previous text's results.
  return { ...query, searchText }
}
