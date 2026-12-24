import type { ReactNode } from 'react'
import type { PaletteName } from '@/lib/palettes'
import type { PatternName } from '@/lib/patterns'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { getPalette, toSeed } from '@/lib/palettes'
import { cn } from '@/lib/utils'

/**
 * The colourful header at the top of a page: a bright gradient with a pattern,
 * an optional sticker above the title, a description, and an optional slot
 * on the right (or below, on phones) for actions or stats.
 *
 *   <PageHero palette="lagoon" pattern="rings" patternScale={1.5}
 *     eyebrow="People" title="Find people" description="Search by name or username" />
 *
 * Give each page its own pattern and size, so pages feel different.
 */
export function PageHero({
  palette = 'lagoon',
  pattern = 'topography',
  patternScale = 1,
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  palette?: PaletteName
  pattern?: PatternName
  /** Draw the pattern bigger (1.5) or smaller (0.85) than its tile size */
  patternScale?: number
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** Actions or stats shown next to the title */
  children?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-3xl border-2 border-ink bg-linear-to-br shadow-pop',
        getPalette(palette).cover,
        className,
      )}
    >
      {/* Seeded by the palette, so pages with the same pattern still differ */}
      <Pattern
        name={pattern}
        seed={toSeed(palette)}
        scale={patternScale}
        className="text-ink/15"
      />
      <div className="relative flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div className="min-w-0">
          {eyebrow && <Sticker>{eyebrow}</Sticker>}
          <h1
            dir="auto"
            className={cn(
              'text-3xl font-black text-ink sm:text-4xl',
              eyebrow && 'mt-3',
            )}
          >
            {title}
          </h1>
          {description && (
            <p className="mt-1.5 max-w-xl text-sm font-semibold text-ink/70 sm:text-base">
              {description}
            </p>
          )}
        </div>
        {children && <div className="shrink-0">{children}</div>}
      </div>
    </section>
  )
}
