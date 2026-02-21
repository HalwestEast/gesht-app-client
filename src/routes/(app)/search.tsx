import { createFileRoute } from '@tanstack/react-router'
import { UsersList } from '@/components/UsersList'

export const Route = createFileRoute('/(app)/search')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Search />
}

function Search() {
  return (
    <p className="text-center text-muted-foreground mt-8">
      <UsersList />
    </p>
  )
}
