import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/auth')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    // Same warm "paper" background with a faint dot grid as the app pages.
    // The login or sign-up page sits in the middle of the screen.
    <main className="flex min-h-dvh flex-col items-center justify-center bg-paper bg-[radial-gradient(rgb(24_24_27/0.08)_1px,transparent_1.2px)] bg-size-[18px_18px] px-4 py-5 sm:px-6 md:py-10">
      <Outlet />
    </main>
  )
}
