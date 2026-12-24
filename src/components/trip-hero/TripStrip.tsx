import { Pattern } from '@/components/pop/Pattern'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'

/**
 * A thin band in a trip's colour and pattern along the top edge of a dialog,
 * so the dialog feels like part of that trip's page.
 * Dialogs and drawers are already positioned (fixed), so the band can sit at
 * their top edge; give the dialog `overflow-hidden` (or a scroll overflow) so
 * the band follows its rounded corners.
 */
export function TripStrip({ tripId }: { tripId: number }) {
  const { palette, pattern, patternScale } = getTripTheme(tripId)

  return (
    <div
      aria-hidden="true"
      className={cn(
        'absolute inset-x-0 top-0 h-3 overflow-hidden border-b-2 border-ink bg-linear-to-br',
        palette.cover,
      )}
    >
      <Pattern
        name={pattern}
        seed={tripId}
        scale={patternScale * 0.75}
        className="text-ink/25"
      />
    </div>
  )
}
