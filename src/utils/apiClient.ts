const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  authRequired = true,
): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    credentials: 'include',
  })

  if (response.status === 401 && authRequired) {
    throw new Error('Unauthorized - Please sign in')
  }

  if (!response.ok) {
    throw new Error(await response.text())
  }

  return response.json()
}
