import { useEffect } from 'react'
import { Browser, divIcon } from 'leaflet'
import {
  AttributionControl,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { DragEndEvent, LatLng } from 'leaflet'
import type { MapArea, Pin } from '@/utils/tripPin'
import { cn } from '@/lib/utils'

/*
 * The map itself, drawn by Leaflet with OpenStreetMap's map images ("tiles").
 * Use it through <PinMap>, which only downloads this file when a map is shown.
 *
 * The tiles are free, with rules (https://operations.osmfoundation.org/policies/tiles/):
 * the "© OpenStreetMap contributors" credit must stay visible, and tiles may
 * not be downloaded ahead of time or for offline use.
 */

export interface LeafletMapProps {
  pin: Pin | null
  /** When given, tapping the map or dragging the pin moves it */
  onPinChange?: (pin: Pin) => void
  /** Moves the map to show this area, e.g. a search result that was picked */
  area?: MapArea | null
}

/** A map without a pin opens on the Kurdistan Region */
const DEFAULT_CENTER: Pin = { lat: 36.2, lng: 44.2 }
const DEFAULT_ZOOM = 7
/** Close enough to see the roads around the pin */
const PIN_ZOOM = 13

// Our own pin instead of Leaflet's default one, whose image files go missing
// when Vite bundles the app
const PIN_ICON = divIcon({
  className: '', // no white box behind it
  html: `
    <svg viewBox="0 0 36 44" class="size-full fill-rose-400 stroke-ink" stroke-width="2.5" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 42S4 28 4 17a14 14 0 0 1 28 0c0 11-14 25-14 25Z" />
      <circle cx="18" cy="17" r="5" class="fill-white" />
    </svg>`,
  iconSize: [36, 44],
  iconAnchor: [18, 42], // the pin's tip
})

// Leaflet's zoom buttons in the app's look, and 40px so they're easy to tap.
// Every class needs the "!", because Leaflet's own CSS wins otherwise.
const ZOOM_BUTTONS =
  '[&_.leaflet-bar]:overflow-hidden! [&_.leaflet-bar]:rounded-xl! [&_.leaflet-bar]:border-ink! [&_.leaflet-bar_a]:size-10! [&_.leaflet-bar_a]:leading-10!'

export default function LeafletMap({
  pin,
  onPinChange,
  area,
}: LeafletMapProps) {
  const isEditable = onPinChange !== undefined

  return (
    // These settings are only read when the map first appears. To show
    // another place later, use `area` or give <PinMap> a new `key`.
    <MapContainer
      center={pin ?? DEFAULT_CENTER}
      zoom={pin ? PIN_ZOOM : DEFAULT_ZOOM}
      minZoom={2}
      worldCopyJump
      // On a page, scrolling past the map must keep scrolling the page: with
      // one finger on phones (two fingers still move the map) and with the
      // mouse wheel on computers
      dragging={isEditable || !Browser.mobile}
      scrollWheelZoom={isEditable}
      attributionControl={false}
      className={cn('size-full font-sans!', ZOOM_BUTTONS)}
    >
      {/* Leaflet's own link would leave the app, so only the map credit stays */}
      <AttributionControl prefix={false} />
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
      />
      {pin && (
        <Marker
          position={pin}
          icon={PIN_ICON}
          interactive={isEditable}
          draggable={isEditable}
          autoPan
          keyboard={false}
          eventHandlers={{
            dragend: (event: DragEndEvent) =>
              onPinChange?.(toPin(event.target.getLatLng())),
          }}
        />
      )}
      {onPinChange && <MovePinOnTap onPinChange={onPinChange} />}
      {area && <ShowArea area={area} />}
    </MapContainer>
  )
}

function MovePinOnTap({ onPinChange }: { onPinChange: (pin: Pin) => void }) {
  useMapEvents({ click: (event) => onPinChange(toPin(event.latlng)) })
  return null
}

function ShowArea({ area }: { area: MapArea }) {
  const map = useMap()

  useEffect(() => {
    map.fitBounds(area, { maxZoom: 16 })
  }, [map, area])

  return null
}

/**
 * The map repeats if you keep moving sideways, and longitudes then go past
 * 180 (e.g. 404). wrap() turns them back into the real ones.
 */
function toPin(position: LatLng): Pin {
  const { lat, lng } = position.wrap()
  return { lat, lng }
}
