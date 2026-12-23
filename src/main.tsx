import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import { routeTree } from './routeTree.gen'
import './styles.css'
import reportWebVitals from './reportWebVitals.ts'
import { Spinner } from './components/ui/spinner.tsx'
import { TooltipProvider } from './components/ui/tooltip.tsx'
import { Toaster } from '@/components/ui/sonner'
import { AuthProvider, useAuth } from '@/context/AuthContext.tsx'
import { cn } from '@/lib/utils'

const queryClient = new QueryClient()

/** An ink spinner on a round white sticker, centred in the space it gets */
function PageSpinner({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <div className="flex size-14 items-center justify-center rounded-full border-2 border-ink bg-white text-ink shadow-pop">
        <Spinner className="size-6" />
      </div>
    </div>
  )
}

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
  // Shown inside the page layout while a page loads, so it fills the content
  // area (flex-1) instead of the whole screen
  defaultPendingComponent: () => (
    <PageSpinner className="min-h-[50dvh] flex-1" />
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
      // Full screen, on the same warm paper and dot grid as the app pages,
      // so nothing flashes when the app appears
      <PageSpinner className="min-h-dvh bg-paper bg-[radial-gradient(rgb(24_24_27/0.08)_1px,transparent_1.2px)] bg-size-[18px_18px]" />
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
          {/* On mobile, lift toasts above the bottom tab bar (3.5rem row, its
              border and the iPhone home-indicator area) with a small gap for
              the toasts' hard shadow. Sonner adds its own 16px on top. */}
          <Toaster
            position="bottom-center"
            className="mb-[calc(3.5rem_+_env(safe-area-inset-bottom))]! md:mb-0!"
          />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>,
  )
}

reportWebVitals()
