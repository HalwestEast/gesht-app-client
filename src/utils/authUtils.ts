import { redirect } from '@tanstack/react-router'
import type { Session } from '@/context/AuthContext.tsx'


/**
 * Require authentication for a route
 * Use in beforeLoad to protect routes
 */
export function requireAuth(
  auth: { session: Session | null; isLoading: boolean } | undefined,
  currentPath: string
) {
  // Don't redirect while loading
  if (!auth || auth.isLoading) {
    return
  }

  // Redirect to login if not authenticated
  if (!auth.session?.user) {
    throw redirect({
      to: '/auth/login',
      search: {
        redirect: currentPath,
      },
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
  redirectTo: string = '/'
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
  currentPath: string
) {
  const session = requireAuth(auth, currentPath)
  if (!session) return

  if (!session.user.role || session.user.role !== role) {
    throw redirect({
      to: '/',
      search: {
        error: 'unauthorized',
      },
    })
  }

  return session
}