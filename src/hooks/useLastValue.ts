import { useState } from 'react'

/**
 * The value, or the last one there was when it's null now. For a dialog that is
 * open while its value isn't null: its text has to stay while it closes.
 */
export function useLastValue<T>(value: T | null): T | null {
  const [last, setLast] = useState(value)
  if (value !== null && value !== last) setLast(value)
  return value ?? last
}
