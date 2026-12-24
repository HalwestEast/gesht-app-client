import { createFileRoute, redirect } from '@tanstack/react-router'

/**
 * Planning a trip is a modal now (components/create-trip/CreateTripModal.tsx),
 * not a page. This keeps old links and bookmarks working: it opens the trips
 * list with the modal on top.
 */
export const Route = createFileRoute('/(app)/create-trip')({
  beforeLoad: () => {
    throw redirect({ to: '/', search: { newTrip: true }, replace: true })
  },
})
