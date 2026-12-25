import { useRef, useState } from 'react'
import { MapPin, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { PinMap } from './PinMap'
import type { FormEvent } from 'react'
import type { Trip } from '@/hooks/api/useGetTrip'
import type { Place } from '@/hooks/api/usePlaceSearch'
import type { MapArea, Pin } from '@/utils/tripPin'
import { SmoothHeight } from '@/components/motion/SmoothHeight'
import { ResponsiveModal } from '@/components/ResponsiveModal'
import { TripStrip } from '@/components/trip-hero/TripStrip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { useUpdateTrip } from '@/hooks/api/useEditTripDetails'
import { toSearchText, usePlaceSearch } from '@/hooks/api/usePlaceSearch'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { getTripPin } from '@/utils/tripPin'

/**
 * The "Add a pin" / "Move pin" button and its modal: search for a place or tap
 * the map, then save. Nothing changes until you save, removing the pin included.
 */
export function EditPinModal({ trip }: { trip: Trip }) {
  const savedPin = getTripPin(trip)
  const [isOpen, setIsOpen] = useState(false)
  const [pin, setPin] = useState<Pin | null>(savedPin)
  const [area, setArea] = useState<MapArea | null>(null)
  const [searchText, setSearchText] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const isTouch = useMediaQuery('(pointer: coarse)')

  const search = usePlaceSearch()
  const updateTrip = useUpdateTrip()

  const hasChanged = pin?.lat !== savedPin?.lat || pin?.lng !== savedPin?.lng

  const handleOpenChange = (open: boolean) => {
    if (open) {
      // Start again from the saved pin, not from what was left last time
      setPin(savedPin)
      setArea(null)
      setSearchText(toSearchText(trip.destination || ''))
      search.reset()
    }
    setIsOpen(open)
  }

  const handleSearch = (event: FormEvent) => {
    event.preventDefault()
    const text = searchText.trim()
    if (!text || search.isPending) return
    // Put the phone's keyboard away: it would cover the results
    if (isTouch) searchInputRef.current?.blur()
    search.mutate(text)
  }

  const handlePick = (place: Place) => {
    setPin(place.pin)
    // A copy, so picking the same place twice moves the map there again
    setArea([...place.area])
    search.reset() // Close the list, so the map is in view
  }

  const handleSave = () => {
    updateTrip.mutate(
      {
        tripId: trip.id,
        body: {
          destinationLat: pin?.lat ?? null,
          destinationLng: pin?.lng ?? null,
        },
      },
      {
        onSuccess: () => {
          setIsOpen(false)
          toast.success(pin ? 'Pin saved' : 'Pin removed', {
            position: 'bottom-center',
          })
        },
        onError: () => {
          toast.error("Couldn't save the pin. Try again.", {
            position: 'bottom-center',
          })
        },
      },
    )
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onOpenChange={handleOpenChange}
      trigger={
        <Button variant="outline" className="h-10">
          <MapPin aria-hidden="true" />
          {savedPin ? 'Move pin' : 'Add pin'}
        </Button>
      }
      title={savedPin ? 'Move pin' : 'Add pin'}
      description="Search or tap the map."
      dialogClassName="sm:max-w-xl"
      banner={<TripStrip tripId={trip.id} />}
      actions={[
        {
          label: updateTrip.isPending ? 'Saving…' : 'Save',
          onClick: handleSave,
          disabled: !hasChanged || updateTrip.isPending,
        },
      ]}
    >
      <div className="flex flex-col gap-3">
        <form role="search" onSubmit={handleSearch} className="flex gap-2">
          <Input
            ref={searchInputRef}
            type="search"
            enterKeyHint="search"
            aria-label="Place name"
            placeholder="e.g. Bekhal waterfall"
            dir="auto"
            autoComplete="off"
            className="h-11"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Button
            type="submit"
            variant="secondary"
            className="h-11"
            disabled={!searchText.trim() || search.isPending}
          >
            {/* Only the icon changes, so the button keeps its width */}
            {search.isPending ? <Spinner /> : <Search aria-hidden="true" />}
            Search
          </Button>
        </form>

        <SearchResults search={search} onPick={handlePick} />

        <PinMap
          pin={pin}
          onPinChange={setPin}
          area={area}
          label="Map for placing the pin"
          className="h-64 sm:h-80"
        />

        {/* min-h-10 keeps its place, so nothing jumps when a pin appears */}
        <div className="flex min-h-10">
          {pin && (
            <div className="flex flex-1 animate-in items-center justify-between gap-3 duration-300 fade-in">
              <p className="text-sm text-ink/70">
                Tap or drag to move the pin.
              </p>
              <Button
                variant="ghost"
                className="h-10 text-rose-600"
                onClick={() => setPin(null)}
              >
                <Trash2
                  aria-hidden="true"
                  className="motion-safe:group-hover/button:rotate-6"
                />
                Remove pin
              </Button>
            </div>
          )}
        </div>
      </div>
    </ResponsiveModal>
  )
}

function SearchResults({
  search,
  onPick,
}: {
  search: ReturnType<typeof usePlaceSearch>
  onPick: (place: Place) => void
}) {
  const answer = search.isError ? 'error' : (search.data ?? null)

  return (
    // The space above it opens too: pt-3 on the inside, instead of the gap
    // between the parts of the modal (which -mt-3 takes back)
    <SmoothHeight open={answer !== null} className="-mt-3">
      <div className="pt-3">
        {answer === 'error' ? (
          <p role="alert" className="text-sm font-semibold text-rose-700">
            Search isn't working. Tap the map instead.
          </p>
        ) : answer?.length === 0 ? (
          <p role="status" className="text-sm font-semibold text-ink/70">
            No results for “<bdi>{search.variables}</bdi>”. Tap the map instead.
          </p>
        ) : (
          <PlaceList places={answer ?? []} onPick={onPick} />
        )}
      </div>
    </SmoothHeight>
  )
}

function PlaceList({
  places,
  onPick,
}: {
  places: Array<Place>
  onPick: (place: Place) => void
}) {
  return (
    <ul
      aria-label="Places found"
      className="divide-y divide-ink/10 overflow-hidden rounded-2xl border-2 border-ink"
    >
      {places.map((place) => (
        <li key={place.id}>
          <button
            type="button"
            onClick={() => onPick(place)}
            className="flex min-h-11 w-full items-start gap-2 px-3 py-2 text-start transition-colors outline-none hover:bg-yellow-50 focus-visible:bg-yellow-200"
          >
            <MapPin
              className="mt-0.5 size-4 shrink-0 text-ink/60"
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1">
              <span
                dir="auto"
                className="block truncate text-sm font-bold text-ink"
              >
                {place.name}
              </span>
              <span dir="auto" className="line-clamp-2 text-xs text-ink/60">
                {place.address}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
