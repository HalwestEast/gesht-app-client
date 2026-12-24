/** A point on the map, in degrees. */
export interface Pin {
  lat: number
  lng: number
}

/** A rectangle on the map: its south-west and north-east corners, as [lat, lng]. */
export type MapArea = [[number, number], [number, number]]

/** The trip's map pin, or null when it has none. */
export function getTripPin(trip: {
  destinationLat: number | null
  destinationLng: number | null
}): Pin | null {
  const { destinationLat: lat, destinationLng: lng } = trip
  // Compare with null: 0 is a real place on the map
  return lat === null || lng === null ? null : { lat, lng }
}

/** Opens the pin in Google Maps (in its app on most phones), for directions. */
export function googleMapsUrl({ lat, lng }: Pin): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`
}
