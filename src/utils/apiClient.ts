const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

/** The API answered, but with an error. `status` is the HTTP status, like 404. */
export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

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
    throw new ApiError('Please sign in', 401)
  }

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status)
  }

  return response.json()
}

/**
 * The API sends errors as JSON: `{ success: false, error: "Search text is required" }`,
 * or, when a field isn't right, `{ success: false, errors: [{ message: "…" }] }`.
 * Use that human-readable text as the error message instead of the raw JSON.
 */
async function readErrorMessage(response: Response): Promise<string> {
  const text = await response.text()
  try {
    const body = JSON.parse(text) as {
      error?: unknown
      message?: unknown
      errors?: Array<{ message?: unknown }>
    }
    const messages = [body.error, body.message, body.errors?.[0]?.message]
    for (const message of messages) {
      if (typeof message === 'string' && message) return message
    }
  } catch {
    // Not JSON: fall back to the raw text below
  }
  return text || `Request failed (${response.status})`
}
