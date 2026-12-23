import { Outlet, createFileRoute } from '@tanstack/react-router'

import { Container } from '@/components/Container'
import { DesktopNav, MobileHeader, MobileTabBar } from '@/components/AppNav'
import { requireAuth } from '@/utils/authUtils.ts'

export const Route = createFileRoute('/(app)')({
  beforeLoad: ({ context, location }) => {
    requireAuth(context.auth, location.pathname)
  },
  component: AppLayout,
})

function AppLayout() {
  return (
    // On mobile, pad the bottom by the tab bar's height (h-14 = 3.5rem plus the
    // iPhone home-indicator area) so it never covers the end of the page.
    <div className="flex min-h-dvh flex-col pb-[calc(3.5rem_+_env(safe-area-inset-bottom))] md:pb-0">
      <MobileHeader />
      <DesktopNav />
      <main className="flex flex-1 flex-col">
        <Container>
          <Outlet />
        </Container>
      </main>
      <MobileTabBar />
    </div>
  )
}
