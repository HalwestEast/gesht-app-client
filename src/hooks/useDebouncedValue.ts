import { useEffect, useState } from 'react'

/**
 * Returns `value`, but only once it has stopped changing for `delayMs`.
 * Used for search-as-you-type, so we send one request after the person
 * pauses instead of one per keystroke.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
