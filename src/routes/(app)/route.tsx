import { Outlet, createFileRoute } from '@tanstack/react-router'

import { Container } from '@/components/Container'
import { DesktopNav, MobileHeader, MobileTabBar } from '@/components/AppNav'
import { CreateTripModal } from '@/components/create-trip/CreateTripModal'
import {
  ShownPageContext,
  usePageTransition,
} from '@/components/motion/pageTransition'
import { useLiveNotifications } from '@/hooks/api/useLiveNotifications'
import { requireAuth } from '@/utils/authUtils.ts'

/** Search params that every page inside the app understands. */
interface AppSearch {
  /** `?newTrip=true` opens the "New trip" modal on top of the page */
  newTrip?: true
}

export const Route = createFileRoute('/(app)')({
  validateSearch: (search: Record<string, unknown>): AppSearch =>
    search.newTrip === true || search.newTrip === 'true'
      ? { newTrip: true }
      : {},
  beforeLoad: ({ context, location }) => {
    requireAuth(context.auth, location.pathname)
  },
  component: AppLayout,
})

function AppLayout() {
  // While signed in, new notifications (activity feed + the dot on the
  // Activity tab) and trip comments arrive live
  useLiveNotifications()
  const { pageRef, shownPage } = usePageTransition()

  return (
    // Warm "paper" background with a faint dot grid. On mobile, pad the bottom
    // by the tab bar's height (h-14 = 3.5rem, plus its 2px top border and the
    // iPhone home-indicator area) so it never covers the end of the page.
    <div className="flex min-h-dvh flex-col bg-paper bg-[radial-gradient(rgb(24_24_27/0.08)_1px,transparent_1.2px)] bg-size-[18px_18px] pb-[calc(3.5rem_+_2px_+_env(safe-area-inset-bottom))] md:pb-0">
      <MobileHeader />
      <DesktopNav />
      {/* overflow-x-clip: tab panels slide in from the side, and on a phone that
          mustn't make the page scroll sideways */}
      <main className="flex flex-1 flex-col overflow-x-clip">
        <ShownPageContext value={shownPage}>
          <Container ref={pageRef}>
            <Outlet />
          </Container>
        </ShownPageContext>
      </main>
      <MobileTabBar />
      {/* Opens on top of any page when the address has ?newTrip=true */}
      <CreateTripModal />
    </div>
  )
}
