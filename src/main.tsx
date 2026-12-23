import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from '@/components/ui/sonner'

import { routeTree } from './routeTree.gen'
import './styles.css'
import reportWebVitals from './reportWebVitals.ts'
import { Spinner } from './components/ui/spinner.tsx'
import { TooltipProvider } from './components/ui/tooltip.tsx'
import { AuthProvider, useAuth } from '@/context/AuthContext.tsx'

const queryClient = new QueryClient()

const router = createRouter({
  routeTree,
  context: {
    queryClient,
    auth: undefined!,
  },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultStructuralSharing: true,
  defaultPreloadStaleTime: 0,
  defaultPendingComponent: () => (
    <div className="flex items-center justify-center h-screen">
      <Spinner />
    </div>
  ),
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

/** Inner App  */
function InnerApp() {
  const auth = useAuth()

  if (auth.isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner />
      </div>
    )
  }

  return <RouterProvider router={router} context={{ queryClient, auth }} />
}

/** Root Render  */
const rootElement = document.getElementById('app')

if (rootElement && !rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)

  root.render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <InnerApp />
          {/* On mobile, lift toasts above the bottom tab bar (incl. the iPhone home-indicator area) */}
          <Toaster
            position="bottom-center"
            className="mb-[calc(2.5rem_+_env(safe-area-inset-bottom))]! md:mb-0!"
          />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>,
  )
}

reportWebVitals()
