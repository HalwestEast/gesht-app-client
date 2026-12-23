import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { authClient, useSession } from '@/lib/auth-client'

export type User = {
  id: string
  email: string
  name: string
  emailVerified: boolean
  image?: string | null
  createdAt: Date
  updatedAt: Date
  role?: string
  username?: string
}

export type Session = {
  user: User
}

type AuthContextType = {
  session: Session | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  signUp: (
    email: string,
    name: string,
    username: string,
    password: string,
  ) => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

/* Helpers */

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error) return err.message
  if (typeof err === 'object' && err !== null && 'message' in err) {
    return String((err as { message: unknown }).message)
  }
  return fallback
}

/* Context */

const AuthContext = createContext<AuthContextType | null>(null)

/* Provider */

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending, refetch } = useSession()
  const queryClient = useQueryClient()

  const session = data && 'user' in data ? (data as Session) : null


  const broadcastRef = useRef<BroadcastChannel | null>(null)

  useEffect(() => {
    const channel = new BroadcastChannel('auth')
    broadcastRef.current = channel

    channel.onmessage = (event) => {
      if (event.data === 'logout') {
        refetch()
      }
    }

    return () => {
      channel.close()
      broadcastRef.current = null
    }
  }, [refetch])

  /* Auth Actions */

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const { error } = await authClient.signIn.email({ email, password })
        if (error) throw error
        await refetch()
        toast.success('Logged in successfully!')
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, 'Login failed'))
        throw err
      }
    },
    [refetch],
  )

  const signUp = useCallback(
    async (email: string, name: string, username: string, password: string) => {
      try {
        const { error } = await authClient.signUp.email({
          email,
          name,
          password,
          username,
        })
        if (error) throw error
        await refetch()
        toast.success('Account created successfully!')
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, 'Sign up failed'))
        throw err
      }
    },
    [refetch],
  )

  const logout = useCallback(async () => {
    await authClient.signOut()
    broadcastRef.current?.postMessage('logout')
    queryClient.clear()
    await refetch()
  }, [queryClient, refetch])

  const refreshSession = useCallback(async () => {
    await refetch()
  }, [refetch])

  const loginWithGoogle = useCallback(async () => {
    try {
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${window.location.origin}/`,
      })
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Google sign in failed'))
      throw err
    }
  }, [])


  const value = useMemo<AuthContextType>(
    () => ({
      session,
      isLoading: isPending,
      isAuthenticated: !!session?.user,
      login,
      loginWithGoogle,
      logout,
      signUp,
      refreshSession,
    }),
    [
      session,
      isPending,
      login,
      loginWithGoogle,
      logout,
      signUp,
      refreshSession,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = use(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
