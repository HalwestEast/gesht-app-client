import {
  CalendarDays,
  MapPin,
  NotebookPen,
  PenLine,
  Sparkles,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { PaletteName } from '@/lib/palettes'
import type { PatternName } from '@/lib/patterns'

/*
 * The questions in the "Plan a trip" modal, in order, and how each one looks.
 * The questions' words and inputs are in CreateTripModal.tsx.
 */

export type StepName =
  | 'title'
  | 'destination'
  | 'when'
  | 'vibe'
  | 'description'
  | 'crew'

export interface Step {
  /** The question's name: its answer is sent under this name */
  name: StepName
  /** Short name, shown and read out with the progress ("Stop 2 of 6 · Place") */
  label: string
  icon: LucideIcon
  /** The header's colour and pattern change with every question */
  palette: PaletteName
  pattern: PatternName
  patternScale: number
  /** A chosen answer takes the question's colour (written out for Tailwind) */
  checkedClass?: string
  required?: boolean
  /** What the Skip button says (only optional questions have one) */
  skipLabel?: string
}

export const STEPS: ReadonlyArray<Step> = [
  {
    name: 'title',
    label: 'Name',
    icon: PenLine,
    palette: 'mango',
    pattern: 'waves',
    patternScale: 1.25,
    required: true,
  },
  {
    name: 'destination',
    label: 'Place',
    icon: MapPin,
    palette: 'lagoon',
    pattern: 'topography',
    patternScale: 1,
    checkedClass: 'data-checked:bg-sky-200 data-checked:hover:bg-sky-200',
    required: true,
  },
  {
    name: 'when',
    label: 'Dates',
    icon: CalendarDays,
    palette: 'citrus',
    pattern: 'grid',
    patternScale: 1.25,
    skipLabel: 'Not sure yet',
  },
  {
    name: 'vibe',
    label: 'Vibe',
    icon: Sparkles,
    palette: 'bubblegum',
    pattern: 'confetti',
    patternScale: 1,
    checkedClass: 'data-checked:bg-pink-200 data-checked:hover:bg-pink-200',
    skipLabel: 'Skip',
  },
  {
    name: 'description',
    label: 'Notes',
    icon: NotebookPen,
    palette: 'lime',
    pattern: 'wiggle',
    patternScale: 1.25,
    skipLabel: 'Skip',
  },
  {
    name: 'crew',
    label: 'Crew',
    icon: Users,
    palette: 'grape',
    pattern: 'overlap',
    patternScale: 1,
    checkedClass: 'data-checked:bg-violet-200 data-checked:hover:bg-violet-200',
    skipLabel: 'Going solo',
  },
]

export function getStep(name: StepName): Step {
  return STEPS.find((step) => step.name === name) ?? STEPS[0]
}

/**
 * Quick picks for "Where are you headed?". Change them to the places your
 * users go most; anyone can still type somewhere else.
 */
export const POPULAR_DESTINATIONS = [
  'Erbil',
  'Duhok',
  'Sulaymaniyah',
  'Shaqlawa',
  'Amedi',
  'Dukan',
]

/** Quick picks for "What's the vibe?". They're saved as the trip's tags. */
export const VIBES = [
  { value: 'hiking', label: 'Hiking' },
  { value: 'road trip', label: 'Road trip' },
  { value: 'picnic', label: 'Picnic' },
  { value: 'camping', label: 'Camping' },
  { value: 'food', label: 'Food' },
  { value: 'culture', label: 'Culture' },
  { value: 'family', label: 'Family' },
  { value: 'chill', label: 'Chill' },
]

/** The "Find a friend" box shows once you follow at least this many people. */
export const FRIEND_FILTER_FROM = 7
