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
 * Where a trip is in time, as a big part and a small label: "12" + "days to go",
 * "Starts" + "today", "Day 3" + "of 6", or "8" + "days" once it's over.
 * Null when the trip has no dates.
 */
export function getTripMoment(
  trip: TripTiming,
): { big: string; small: string } | null {
  const daysToGo = daysUntilStart(trip.startDate)
  if (daysToGo === null) return null

  const totalDays = getTripLengthDays(trip.startDate, trip.endDate)

  if (trip.status === 'completed' && totalDays) {
    return { big: String(totalDays), small: totalDays === 1 ? 'day' : 'days' }
  }
  if (daysToGo > 0) {
    return {
      big: String(daysToGo),
      small: daysToGo === 1 ? 'day to go' : 'days to go',
    }
  }
  if (daysToGo === 0 && !totalDays) return { big: 'Starts', small: 'today' }

  const day = 1 - daysToGo
  return totalDays
    ? { big: `Day ${Math.min(day, totalDays)}`, small: `of ${totalDays}` }
    : { big: `Day ${day}`, small: 'no end date' }
}
