export const daysUntilStart = (start?: string | Date | null) => {
  if (!start) return null

  const startDate = new Date(start)
  const today = new Date()

  const msInDay = 1000 * 60 * 60 * 24
  const days = Math.ceil((startDate.getTime() - today.getTime()) / msInDay)

  return Math.max(days, 0)
}
