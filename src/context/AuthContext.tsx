import { createContext, use, useEffect } from 'react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { authClient, useSession } from '@/lib/auth-client'

export type User = {
  id: string
  email: string
  name?: string
  role?: string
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
/*  Context  */

const AuthContext = createContext<AuthContextType | null>(null)

/*  Provider */

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending, refetch } = useSession()

  const queryClient = useQueryClient()

  const session = (data as Session | null) ?? null

  /* Cross-tab logout sync */
  useEffect(() => {
    const channel = new BroadcastChannel('auth')

    channel.onmessage = (event) => {
      if (event.data === 'logout') {
        refetch()
      }
    }

    return () => channel.close()
  }, [refetch])

  /*  Auth Actions  */

  const login = async (email: string, password: string) => {
    try {
      const { error } = await authClient.signIn.email({ email, password })
      if (error) throw error
      await refetch()
      toast.success('Logged in successfully!')
    } catch (err: any) {
      toast.error(err.message || 'Login failed')
      throw err
    }
  }

  const signUp = async (
    email: string,
    name: string,
    username: string,
    password: string,
  ) => {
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
    } catch (err: any) {
      toast.error(err.message || 'Sign up failed')
      throw err
    }
  }

  const logout = async () => {
    await authClient.signOut()
    const channel = new BroadcastChannel('auth')
    channel.postMessage('logout')
    channel.close()

    queryClient.clear()
    await refetch()
  }

  const refreshSession = async () => {
    await refetch()
  }

  const loginWithGoogle = async () => {
    try {
      await authClient.signOut()
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: window.location.origin + '/',
      })
    } catch (err: any) {
      toast.error(err.message || 'Google sign in failed')
      throw err
    }
  }

  /* Context Value  */

  const value: AuthContextType = {
    session,
    isLoading: isPending,
    isAuthenticated: !!session?.user,
    login,
    loginWithGoogle,
    logout,
    signUp,
    refreshSession,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = use(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
