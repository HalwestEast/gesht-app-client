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
    throw new Error(await readErrorMessage(response))
  }

  return response.json()
}

/**
 * The API sends errors as JSON: `{ success: false, error: "Search text is required" }`.
 * Use that human-readable text as the error message instead of the raw JSON.
 */
async function readErrorMessage(response: Response): Promise<string> {
  const text = await response.text()
  try {
    const body = JSON.parse(text) as { error?: unknown; message?: unknown }
    if (typeof body.error === 'string' && body.error) return body.error
    if (typeof body.message === 'string' && body.message) return body.message
  } catch {
    // Not JSON: fall back to the raw text below
  }
  return text || `Request failed (${response.status})`
}
