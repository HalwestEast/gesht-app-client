import { Suspense, lazy } from 'react'
import { CatchBoundary } from '@tanstack/react-router'
import type { LeafletMapProps } from './LeafletMap'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

// Downloaded the first time a map is shown, so trips without one stay light
const LeafletMap = lazy(() => import('./LeafletMap'))

interface PinMapProps extends LeafletMapProps {
  /** What the map shows, for screen readers */
  label: string
  /** Must set a height: a map has none of its own */
  className?: string
}

/** A framed map with an optional pin. Add `onPinChange` to make it movable. */
export function PinMap({ label, className, ...mapProps }: PinMapProps) {
  return (
    <div
      role="region"
      aria-label={label}
      // Phones show dialogs as a drawer you can drag. Without this, moving
      // the map would drag the drawer too.
      data-vaul-no-drag
      className={cn(
        // `isolate` keeps Leaflet's high z-indexes inside this box, so the
        // map stays below the nav bar and dialogs
        'relative isolate overflow-hidden rounded-2xl border-2 border-ink has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-sky-300/70',
        className,
      )}
    >
      {/* If the map can't load, only this box shows it, not the whole page */}
      <CatchBoundary getResetKey={() => 'map'} errorComponent={MapFailed}>
        <Suspense fallback={<Skeleton className="size-full rounded-none" />}>
          <LeafletMap {...mapProps} />
        </Suspense>
      </CatchBoundary>
    </div>
  )
}

function MapFailed() {
  return (
    <p
      role="alert"
      className="flex size-full items-center justify-center bg-ink/5 p-6 text-center text-sm font-semibold text-ink/70"
    >
      The map couldn't load. Check your connection, then reload the page.
    </p>
  )
}
