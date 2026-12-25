import { memo } from 'react'
import type { ReactNode } from 'react'

/**
 * While `when` is true, this keeps showing what was in it before. For things
 * that are closing: a dialog shouldn't lose the name in its title, or go from
 * "Saving..." back to "Save", while it's still fading out.
 */
export const Frozen = memo(
  ({ children }: { when: boolean; children: ReactNode }) => children,
  (_before, now) => now.when,
)
