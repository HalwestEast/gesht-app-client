import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import {
  QueryClient,
  QueryClientProvider,
  notifyManager,
} from '@tanstack/react-query'

import { routeTree } from './routeTree.gen'
import './styles.css'
import reportWebVitals from './reportWebVitals.ts'
import { Spinner } from './components/ui/spinner.tsx'
import { TooltipProvider } from './components/ui/tooltip.tsx'
import { Toaster } from '@/components/ui/sonner'
import { AuthProvider, useAuth } from '@/context/AuthContext.tsx'

const queryClient = new QueryClient()

// Components hear about changed data before the browser draws the next frame.
// By default that's a moment later, and when you save something, the old text
// could flash by before the new one shows.
notifyManager.setScheduler(queueMicrotask)

/**
 * Loading screen: an ink spinner on a round white sticker, on the same warm
 * paper and dot grid as the app pages. It is `fixed` to the whole screen, so
 * it looks the same whether the whole app or just one page is loading (the
 * nav bars have z-40, so they stay on top of it).
 */
function PageSpinner() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-paper bg-[radial-gradient(rgb(24_24_27/0.08)_1px,transparent_1.2px)] bg-size-[18px_18px]">
      {/* It waits a moment before it shows, so it doesn't flash by when
          loading is quick */}
      <div className="flex size-14 animate-in items-center justify-center rounded-full border-2 border-ink bg-white text-ink shadow-pop duration-300 fade-in delay-150 fill-mode-backwards">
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
  defaultPendingComponent: PageSpinner,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

/** Inner App  */
function InnerApp() {
  const auth = useAuth()

  // Signing in or out loads the session again. The sign-in pages stay on screen
  // for that: otherwise they'd blink, and forget what you typed.
  const isSignInPage = window.location.pathname.startsWith('/auth/')

  if (auth.isLoading && !isSignInPage) {
    return <PageSpinner />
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
