import { Navigation } from 'lucide-react'
import { EditPinModal } from './EditPinModal'
import { PinMap } from './PinMap'
import type { Trip } from '@/hooks/api/useGetTrip'
import { Button } from '@/components/ui/button'
import { getTripPin, googleMapsUrl } from '@/utils/tripPin'

/**
 * Where the trip is, on a map. Without a pin, people who can edit the trip see
 * a button to add one, and everyone else sees nothing.
 */
export function TripMap({ trip, canEdit }: { trip: Trip; canEdit: boolean }) {
  const pin = getTripPin(trip)

  if (!pin && !canEdit) return null

  return (
    <section className="rounded-3xl border-2 border-ink bg-white p-5 shadow-pop-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-black text-ink">Map</h2>
        {canEdit && <EditPinModal trip={trip} />}
      </div>

      {pin ? (
        <>
          <PinMap
            // A new key redraws the map when the pin moves
            key={`${pin.lat},${pin.lng}`}
            pin={pin}
            label={`Map of ${trip.destination || trip.title}`}
            className="mt-4 h-56 sm:h-72"
          />
          <Button asChild variant="outline" className="mt-4 h-10">
            <a href={googleMapsUrl(pin)} target="_blank" rel="noreferrer">
              <Navigation aria-hidden="true" />
              Open in Google Maps
            </a>
          </Button>
        </>
      ) : (
        <p className="mt-1 text-sm text-ink/70">
          Drop a pin so your crew knows exactly where to go.
        </p>
      )}
    </section>
  )
}
