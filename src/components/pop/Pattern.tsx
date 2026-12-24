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
 *   <Pattern name="hexagons" className="text-ink/15" />
 *   <Pattern name="topography" seed={trip.id} scale={1.5} className="text-white/40" />
 *
 * The pattern names are in lib/patterns.ts (topography, dots, waves, hexagons…).
 */
export function Pattern({
  name,
  seed = 0,
  scale = 1,
  className,
}: {
  name: PatternName
  /**
   * Shows a different part of the pattern, so two cards next to each other
   * don't look identical. The same seed always shows the same part.
   */
  seed?: number
  /** Make the pattern bigger (2) or smaller (0.75) */
  scale?: number
  className?: string
}) {
  const { image, width, height } = PATTERNS[name]
  const size = `${width * scale}px ${height * scale}px`
  // Odd multipliers spread neighbouring seeds far apart on the tile
  const position = `${-((seed * 97) % width) * scale}px ${-((seed * 61) % height) * scale}px`
  const style: CSSProperties = {
    maskImage: image,
    WebkitMaskImage: image,
    maskSize: size,
    WebkitMaskSize: size,
    maskPosition: position,
    WebkitMaskPosition: position,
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
