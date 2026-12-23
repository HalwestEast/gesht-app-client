/*
 * Username rules, shared by sign-up and "Edit profile".
 * They match the server (better-auth's username plugin with default settings):
 * 3–30 characters, only a–z, 0–9, "_" and ".", stored in lowercase.
 */

export const USERNAME_MIN_LENGTH = 3
export const USERNAME_MAX_LENGTH = 30
export const USERNAME_PATTERN = /^[a-z0-9_.]{3,30}$/

export const USERNAME_TAKEN_MESSAGE = 'That username is taken. Try another one.'
const TAKEN = USERNAME_TAKEN_MESSAGE
const TOO_SHORT = `Use at least ${USERNAME_MIN_LENGTH} characters.`
const TOO_LONG = `Use at most ${USERNAME_MAX_LENGTH} characters.`
const INVALID = 'Use only a–z, 0–9, _ and .'

/** What people type → what we store: trim, drop a leading "@", lowercase. */
export function normalizeUsername(value: string): string {
  return value.trim().replace(/^@+/, '').toLowerCase()
}

/** Returns a message explaining what's wrong, or null if the username is fine. */
export function getUsernameProblem(username: string): string | null {
  if (username.length < USERNAME_MIN_LENGTH) return TOO_SHORT
  if (username.length > USERNAME_MAX_LENGTH) return TOO_LONG
  if (!USERNAME_PATTERN.test(username)) return INVALID
  return null
}

/*
 * Friendly messages for better-auth's username error codes. Each code is
 * listed twice on purpose: our server (better-auth 1.3) builds the code from
 * the message text ("Username is too short" → "USERNAME_IS_TOO_SHORT"),
 * while newer versions send the short names ("USERNAME_TOO_SHORT").
 */
const USERNAME_ERROR_MESSAGES: Partial<Record<string, string>> = {
  USERNAME_IS_ALREADY_TAKEN: TAKEN,
  USERNAME_IS_ALREADY_TAKEN_PLEASE_TRY_ANOTHER: TAKEN,
  USERNAME_TOO_SHORT: TOO_SHORT,
  USERNAME_IS_TOO_SHORT: TOO_SHORT,
  USERNAME_TOO_LONG: TOO_LONG,
  USERNAME_IS_TOO_LONG: TOO_LONG,
  INVALID_USERNAME: INVALID,
  USERNAME_IS_INVALID: INVALID,
}

/** True when the server says the username belongs to someone else. */
export function isUsernameTakenError(
  error: { code?: string } | null | undefined,
): boolean {
  return describeUsernameError(error) === USERNAME_TAKEN_MESSAGE
}

/** A friendly message for a username error from the server, or null if it isn't one. */
export function describeUsernameError(
  error: { code?: string } | null | undefined,
): string | null {
  return error?.code ? (USERNAME_ERROR_MESSAGES[error.code] ?? null) : null
}
