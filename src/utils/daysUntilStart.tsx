const MS_PER_DAY = 1000 * 60 * 60 * 24

/** How many days until a date, by the calendar: 0 is today, -1 is yesterday. */
export const daysUntilStart = (start?: string | Date | null) => {
  if (!start) return null

  const startDay = new Date(start).setHours(0, 0, 0, 0)
  const today = new Date().setHours(0, 0, 0, 0)

  return Math.round((startDay - today) / MS_PER_DAY)
}
