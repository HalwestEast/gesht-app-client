import { useCallback } from 'react'
import {
  useCanGoBack,
  useNavigate,
  useRouter,
  useSearch,
} from '@tanstack/react-router'

/*
 * The "New trip" modal is opened by the address bar: `?newTrip=true` on any
 * page inside the app (the search param is declared in routes/(app)/route.tsx,
 * and the modal is mounted there too). Keeping it in the URL means:
 * - the phone's back button closes the modal, the way it closes a screen
 * - any button anywhere can open it, without passing state around
 * - the old /create-trip address can redirect straight to it
 */

/** Whether the "New trip" modal is open. */
export function useIsCreateTripOpen() {
  return useSearch({
    from: '/(app)',
    select: (search) => search.newTrip === true,
  })
}

/** Opens the modal on top of the page you're on. */
export function useOpenCreateTrip() {
  const navigate = useNavigate()

  return useCallback(() => {
    void navigate({
      to: '.',
      search: (prev) => ({ ...prev, newTrip: true }),
      // The page underneath stays where you scrolled to
      resetScroll: false,
    })
  }, [navigate])
}

/** Closes the modal, staying on the page underneath. */
export function useCloseCreateTrip() {
  const navigate = useNavigate()
  const router = useRouter()
  const canGoBack = useCanGoBack()

  return useCallback(() => {
    if (canGoBack) {
      // Opening the modal added a history entry, so going back closes it and
      // the back button doesn't have to be pressed twice afterwards
      router.history.back()
      return
    }
    // The modal was the first thing this tab opened (a shared link), so there
    // is nowhere to go back to: take the flag out of the address instead
    void navigate({
      to: '.',
      search: (prev) => ({ ...prev, newTrip: undefined }),
      replace: true,
      resetScroll: false,
    })
  }, [canGoBack, navigate, router])
}
