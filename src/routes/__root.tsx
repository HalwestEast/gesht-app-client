import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import type { Session } from '@/context/AuthContext.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { useAuth } from '@/context/AuthContext.tsx'

type RouterContext = {
  queryClient: QueryClient
  auth: {
    session: Session | null
    isLoading: boolean
    isAuthenticated: boolean
  }
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
})

function RootComponent() {
  const { isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner />
      </div>
    )
  }

  return <Outlet />
}
