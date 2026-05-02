import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'

import type { QueryClient } from '@tanstack/react-query'
import type { Session } from '@/context/AuthContext.tsx'

type RouterContext = {
  queryClient: QueryClient
  auth: {
    session: Session | null
    isLoading: boolean
    isAuthenticated: boolean
  }
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <>
      <Outlet />
    </>
  ),
})
