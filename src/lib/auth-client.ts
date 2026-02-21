import { createAuthClient } from 'better-auth/react'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export const authClient = createAuthClient({
  baseURL: BASE_URL,
  fetchOptions: {
    credentials: 'include',
  },
})

export const { signIn, signUp, signOut, useSession } = authClient
