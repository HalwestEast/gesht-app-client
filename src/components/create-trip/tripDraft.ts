import type { StepName } from './steps'

/**
 * The answers so far, kept in React state for the live ticket and for checks
 * like "back before you leave". The required answers (title, destination) are
 * sent from here. The optional ones are read from the form when it is
 * submitted (see handleSubmit in CreateTripModal.tsx), so skipped answers are
 * always left out.
 */
export interface Draft {
  title: string
  /** The place on the ticket: a quick pick or what was typed */
  destination: string
  /** The "Somewhere else" box */
  otherDestination: string
  /** YYYY-MM-DD, from Today, Tomorrow or the date box */
  startDate: string
  /** The date box under Today and Tomorrow */
  pickedStartDate: string
  endDate: string
  vibes: Array<string>
  /** The "your own" vibes box: comma-separated */
  otherVibes: string
  description: string
  /** Ids of the friends being invited */
  crew: Array<string>
}

export const EMPTY_DRAFT: Draft = {
  title: '',
  destination: '',
  otherDestination: '',
  startDate: '',
  pickedStartDate: '',
  endDate: '',
  vibes: [],
  otherVibes: '',
  description: '',
  crew: [],
}

/**
 * When a question is skipped, the questionnaire clears its answer. This
 * clears our copy too, so the ticket and the date boxes match.
 */
export const CLEARED_WHEN_SKIPPED: Record<StepName, Partial<Draft>> = {
  title: {},
  destination: {},
  when: { startDate: '', pickedStartDate: '', endDate: '' },
  vibe: { vibes: [], otherVibes: '' },
  description: { description: '' },
  crew: { crew: [] },
}

/** Vibes become tags: one per pick, and typed ones split at the commas. */
export function toTags(values: Array<string>): Array<string> {
  const tags = values
    .flatMap((value) => value.split(','))
    // The API keeps tags in lower case, up to 50 letters
    .map((tag) => tag.trim().toLowerCase().slice(0, 50))
    .filter((tag) => tag.length > 0)
  return [...new Set(tags)]
}

// ── Dates ───────────────────────────────────────────────────────────────────

/** A date as YYYY-MM-DD in the user's own time zone, like <input type="date">. */
export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

const dayFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})

/**
 * "2026-12-24" → "Thu, Dec 24". Built from its parts because
 * new Date("2026-12-24") means midnight in London, which is still the day
 * before in time zones behind it.
 */
export function formatDay(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return dayFormat.format(new Date(year, month - 1, day))
}

/** "Thu, Dec 24 – Sat, Dec 26", or one day, or nothing without a start. */
export function formatDates(start: string, end: string): string {
  if (!start) return ''
  if (!end || end === start) return formatDay(start)
  return `${formatDay(start)} – ${formatDay(end)}`
}
