import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { MapArea, Pin } from '@/utils/tripPin'

/*
 * Finds places by name with Nominatim, OpenStreetMap's free place search.
 * This is the only file that knows about it, so it's easy to swap for another
 * service. Its rules (https://operations.osmfoundation.org/policies/nominatim/):
 * - At most 1 search per second for the whole app, all users together. If the
 *   app grows, send searches through our API with a shared cache, or pay for
 *   a service.
 * - No search-as-you-type: only search when someone presses Enter or Search.
 * - Keep the results, so the same search isn't sent again.
 * - Show "© OpenStreetMap contributors". The map under the results does.
 */
const SEARCH_URL = 'https://nominatim.openstreetmap.org/search'
const MIN_MS_BETWEEN_SEARCHES = 1000
const KEEP_RESULTS_MS = 1000 * 60 * 60

export interface Place {
  id: number
  name: string
  /** Where it is: "Rawanduz District, Erbil Governorate, Iraq" */
  address: string
  pin: Pin
  /** How much map to show: small for a waterfall, big for a city */
  area: MapArea
}

/** The parts of a Nominatim result we use. It sends coordinates as text. */
interface NominatimPlace {
  place_id: number
  name: string
  display_name: string
  lat: string
  lon: string
  /** [south, north, west, east] */
  boundingbox: [string, string, string, string]
}

/**
 * We write "Slemani", but the search calls it "Sulaymaniyah". Only for places
 * in Iraq: Riyadh also has a district called As Sulaymaniyah.
 */
function withLocalSpelling(text: string, address: string): string {
  return address.endsWith('Iraq')
    ? text.replace(/\b(?:as[- ])?sula[iy]maniyah?\b/gi, 'Slemani')
    : text
}

function toPlace(result: NominatimPlace): Place {
  const [south, north, west, east] = result.boundingbox.map(Number)
  // display_name is the name and the address in one line. Street addresses
  // have no name of their own, so the first part of the line stands in.
  const [firstPart, ...rest] = result.display_name.split(', ')
  const address = rest.join(', ')

  return {
    id: result.place_id,
    name: withLocalSpelling(result.name || firstPart, address),
    address: withLocalSpelling(address, address),
    pin: { lat: Number(result.lat), lng: Number(result.lon) },
    area: [
      [south, west],
      [north, east],
    ],
  }
}

/**
 * A trip's destination, ready to search for. Leaves out names in brackets,
 * because two names for one place confuse the search: "Erbil (Hewlêr),
 * Kurdistan Region, Iraq" finds an oil company, and without "(Hewlêr)" it
 * finds Erbil.
 */
export function toSearchText(destination: string): string {
  return destination.replace(/\s*\([^)]*\)/g, '').trim()
}

let nextSearchAt = 0

async function searchPlaces(text: string): Promise<Array<Place>> {
  const wait = nextSearchAt - Date.now()
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
  nextSearchAt = Date.now() + MIN_MS_BETWEEN_SEARCHES

  const params = new URLSearchParams({ q: text, format: 'jsonv2', limit: '5' })
  const response = await fetch(`${SEARCH_URL}?${params}`)
  if (!response.ok) throw new Error(`Place search failed (${response.status})`)

  const results = (await response.json()) as Array<NominatimPlace>
  return results.map(toPlace)
}

/**
 * Searches for places when you call `mutate(text)`. A mutation, not a query,
 * because queries also refetch by themselves (on errors, or when you come back
 * to the tab), and we only want to search when someone asks.
 */
export function usePlaceSearch() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (text: string) =>
      queryClient.fetchQuery({
        queryKey: ['place-search', text],
        queryFn: () => searchPlaces(text),
        staleTime: Infinity, // Places don't move
        gcTime: KEEP_RESULTS_MS,
        networkMode: 'always',
      }),
    // When offline, fail straight away instead of waiting for a connection
    networkMode: 'always',
  })
}
