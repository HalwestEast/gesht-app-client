import { createFileRoute } from '@tanstack/react-router'
import { UserProfilePage } from '@/components/userProfilePage'

export const Route = createFileRoute('/(app)/profile/$username')({
  component: UserProfilePage,
})
