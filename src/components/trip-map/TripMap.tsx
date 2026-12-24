import { MapPin, Navigation } from 'lucide-react'
import { EditPinModal } from './EditPinModal'
import { PinMap } from './PinMap'
import type { Trip } from '@/hooks/api/useGetTrip'
import { SmoothHeight } from '@/components/motion/SmoothHeight'
import { Pattern } from '@/components/pop/Pattern'
import { Button } from '@/components/ui/button'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { getTripPin, googleMapsUrl } from '@/utils/tripPin'

/** The trip page's Map tab: where the trip is, and for editors the pin's button. */
export function TripMap({ trip, canEdit }: { trip: Trip; canEdit: boolean }) {
  const pin = getTripPin(trip)

  // Same colour and pattern as the trip's card and header
  const { palette, pattern, patternScale } = getTripTheme(trip.id)

  return (
    <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-black text-ink">Map</h2>
        {canEdit && <EditPinModal trip={trip} />}
      </div>

      {/* Makes room for the map when you add a pin */}
      <SmoothHeight>
        {pin ? (
          <>
            <PinMap
              // A new key redraws the map when the pin moves
              key={`${pin.lat},${pin.lng}`}
              pin={pin}
              label={`Map of ${trip.destination || trip.title}`}
              className="mt-4 h-[45svh] min-h-64 animate-in duration-300 fade-in"
            />
            <Button asChild variant="outline" className="mt-4 h-10">
              <a href={googleMapsUrl(pin)} target="_blank" rel="noreferrer">
                <Navigation aria-hidden="true" />
                Open in Google Maps
              </a>
            </Button>
          </>
        ) : (
          // Empty state: a pale panel in the trip's colours
          <div
            className={cn(
              'relative mt-5 animate-in overflow-hidden rounded-2xl px-6 py-10 text-center duration-300 fade-in',
              palette.tint,
            )}
          >
            <Pattern
              name={pattern}
              seed={trip.id}
              scale={patternScale}
              className="text-ink/[0.07]"
            />
            <div className="relative flex flex-col items-center gap-1.5">
              <span className="mb-2 grid size-14 -rotate-3 place-items-center rounded-2xl border-2 border-ink bg-white text-ink shadow-pop-sm">
                <MapPin className="size-6" aria-hidden="true" />
              </span>
              <p className="text-base font-black text-ink">No pin yet</p>
              {!canEdit && (
                <p className="text-sm text-ink/70">An admin can add one.</p>
              )}
            </div>
          </div>
        )}
      </SmoothHeight>
    </section>
  )
}
