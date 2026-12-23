import { daysUntilStart } from '@/utils/daysUntilStart'

const MS_PER_DAY = 1000 * 60 * 60 * 24

interface TripTiming {
  status: string
  startDate: string | null
  endDate: string | null
}

/** Length of a trip in days, counting both the first and last day. */
export function getTripLengthDays(
  startDate: string | null,
  endDate: string | null,
): number | null {
  if (!startDate || !endDate) return null
  const ms = new Date(endDate).getTime() - new Date(startDate).getTime()
  return Math.max(1, Math.round(ms / MS_PER_DAY) + 1)
}

/**
 * The big countdown line for a trip, split into a big part and a small label:
 * "12" + "days to go", "Day 3" + "of 6", "8" + "days of memories", "TBD" + "pick some dates".
 */
export function getTripMoment(trip: TripTiming): {
  big: string
  small: string
} {
  const totalDays = getTripLengthDays(trip.startDate, trip.endDate)

  if (trip.status === 'ongoing') {
    if (!trip.startDate) return { big: 'Now', small: 'on the road' }
    const elapsed = Date.now() - new Date(trip.startDate).getTime()
    const day = Math.max(1, Math.floor(elapsed / MS_PER_DAY) + 1)
    return totalDays
      ? { big: `Day ${Math.min(day, totalDays)}`, small: `of ${totalDays}` }
      : { big: `Day ${day}`, small: 'on the road' }
  }

  if (trip.status === 'completed') {
    if (!totalDays) return { big: 'Done', small: 'memories made' }
    return {
      big: String(totalDays),
      small: totalDays === 1 ? 'day of memories' : 'days of memories',
    }
  }

  // Planning (and anything else): count down to the start
  const days = daysUntilStart(trip.startDate)
  if (days === null) return { big: 'TBD', small: 'pick some dates' }
  if (days === 0) return { big: 'Today', small: 'adventure starts' }
  return { big: String(days), small: days === 1 ? 'day to go' : 'days to go' }
}
