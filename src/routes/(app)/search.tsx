import { createFileRoute } from '@tanstack/react-router'
import { UsersList } from '@/components/UsersList'

export const Route = createFileRoute('/(app)/search')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="text-2xl font-medium mb-1">Find people</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Search by username to follow someone
      </p>
      <UsersList />
    </div>
  )
}
