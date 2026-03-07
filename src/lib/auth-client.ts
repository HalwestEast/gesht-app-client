import { createAuthClient } from 'better-auth/react'
import { usernameClient } from 'better-auth/client/plugins'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export const authClient = createAuthClient({
  baseURL: BASE_URL,
  fetchOptions: {
    credentials: 'include',
  },
  plugins: [usernameClient()],
})

export const { signIn, signUp, signOut, useSession } = authClient
