import { useCallback, useState } from 'react'

/**
 * Keeps something on the page after it closes, until its closing animation is
 * done. Render it while `present` is true, and call `onExited` when the
 * animation ends.
 */
export function usePresence(open: boolean) {
  const [present, setPresent] = useState(open)
  if (open && !present) setPresent(true)

  const onExited = useCallback(() => setPresent(false), [])
  return { present: present || open, onExited }
}
