import type { CSSProperties } from 'react'
import type { PatternName } from '@/lib/patterns'
import { PATTERNS } from '@/lib/patterns'
import { cn } from '@/lib/utils'

/**
 * A repeating background pattern (see lib/patterns.ts) that fills its nearest
 * positioned parent, so give the parent `relative` (and `overflow-hidden` for
 * rounded corners). Put content after it in a `relative` wrapper so it sits on top.
 *
 * The pattern is painted in the current text colour, so choose its shade with a
 * text class:
 *   <Pattern name="waves" className="text-ink/15" />
 *   <Pattern name="dots" scale={1.5} className="text-white/40" />
 */
export function Pattern({
  name,
  scale = 1,
  className,
}: {
  name: PatternName
  /** Make the pattern bigger (2) or smaller (0.75) */
  scale?: number
  className?: string
}) {
  const { image, width, height } = PATTERNS[name]
  const size = `${width * scale}px ${height * scale}px`
  const style: CSSProperties = {
    maskImage: image,
    WebkitMaskImage: image,
    maskSize: size,
    WebkitMaskSize: size,
    maskRepeat: 'repeat',
    WebkitMaskRepeat: 'repeat',
  }

  return (
    <div
      aria-hidden="true"
      style={style}
      className={cn(
        'pointer-events-none absolute inset-0 bg-current',
        className,
      )}
    />
  )
}
