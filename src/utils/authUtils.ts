import { redirect } from '@tanstack/react-router'
import type { Session } from '@/context/AuthContext.tsx'

/**
 * Require authentication for a route
 * Use in beforeLoad to protect routes
 */
export function requireAuth(
  auth: { session: Session | null; isLoading: boolean } | undefined,
  currentPath: string,
) {
  if (!auth || auth.isLoading || !auth.session?.user) {
    throw redirect({
      to: '/auth/login',
      search: { redirect: currentPath },
    })
  }

  return auth.session
}

/**
 * Redirect if already authenticated
 * Use in login/signup routes
 */
export function redirectIfAuthenticated(
  auth: { session: Session | null; isLoading: boolean } | undefined,
  redirectTo: string = '/',
) {
  if (!auth || auth.isLoading) {
    return
  }

  if (auth.session?.user) {
    throw redirect({ to: redirectTo })
  }
}

/**
 * Require specific role
 * Use for role-based protection
 */
export function requireRole(
  auth: { session: Session | null; isLoading: boolean } | undefined,
  role: string,
  currentPath: string,
) {
  const session = requireAuth(auth, currentPath)
  if (!session) return

  if (!session.user.role || session.user.role !== role) {
    // Written as a plain address because `error` isn't one of the search
    // params the app declares (see routes/(app)/route.tsx), so a typed
    // `search: { error }` wouldn't compile. Nothing reads it yet.
    throw redirect({ href: '/?error=unauthorized' })
  }

  return session
}
