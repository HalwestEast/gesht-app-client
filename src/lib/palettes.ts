import { pickPattern, pickPatternScale } from './patterns'
import type { PatternName } from './patterns'

/*
 * Colour palettes ("shades") for the pop look. Each palette is a family of
 * Tailwind shades of one colour, so a page or card can use the bright cover
 * for its hero and the paler shades for calmer areas around it.
 * Class names are written out in full so Tailwind can find them.
 */
export interface Palette {
  name: PaletteName
  /** Bright gradient for heroes and covers: use with bg-linear-to-br */
  cover: string
  /** Very pale background for big calm areas */
  tint: string
  /** Soft shade for chips, highlights and avatar backgrounds */
  soft: string
  /** Strong solid shade for small accents (dots, bars, active states) */
  strong: string
  /** Dark text that reads well on the tint and soft shades */
  text: string
  /** Dark, slightly see-through shade behind white text on a photo: use with bg-linear-to-b */
  shade: string
}

export type PaletteName =
  | 'mango'
  | 'bubblegum'
  | 'lagoon'
  | 'lime'
  | 'grape'
  | 'citrus'

// The order matters: trips pick a palette by `id % 6`, so changing it
// would recolour everyone's trips.
export const PALETTES: Array<Palette> = [
  {
    name: 'mango',
    cover: 'from-amber-300 to-orange-400',
    tint: 'bg-orange-50',
    soft: 'bg-orange-200',
    strong: 'bg-orange-400',
    text: 'text-orange-950',
    shade: 'via-orange-950/75 to-orange-950/95',
  },
  {
    name: 'bubblegum',
    cover: 'from-pink-300 to-rose-400',
    tint: 'bg-pink-50',
    soft: 'bg-pink-200',
    strong: 'bg-rose-400',
    text: 'text-rose-950',
    shade: 'via-rose-950/75 to-rose-950/95',
  },
  {
    name: 'lagoon',
    cover: 'from-cyan-300 to-sky-400',
    tint: 'bg-sky-50',
    soft: 'bg-sky-200',
    strong: 'bg-sky-400',
    text: 'text-sky-950',
    shade: 'via-sky-950/75 to-sky-950/95',
  },
  {
    name: 'lime',
    cover: 'from-lime-300 to-emerald-400',
    tint: 'bg-lime-50',
    soft: 'bg-lime-200',
    strong: 'bg-emerald-400',
    text: 'text-emerald-950',
    shade: 'via-emerald-950/75 to-emerald-950/95',
  },
  {
    name: 'grape',
    cover: 'from-violet-300 to-fuchsia-400',
    tint: 'bg-violet-50',
    soft: 'bg-violet-200',
    strong: 'bg-fuchsia-400',
    text: 'text-violet-950',
    shade: 'via-violet-950/75 to-violet-950/95',
  },
  {
    name: 'citrus',
    cover: 'from-yellow-200 to-amber-400',
    tint: 'bg-yellow-50',
    soft: 'bg-yellow-200',
    strong: 'bg-amber-400',
    text: 'text-amber-950',
    shade: 'via-amber-950/75 to-amber-950/95',
  },
]

export function getPalette(name: PaletteName): Palette {
  return PALETTES.find((p) => p.name === name) ?? PALETTES[0]
}

/** Turn a string (e.g. a username) or number into a stable number. */
export function toSeed(value: string | number): number {
  if (typeof value === 'number') return Math.abs(Math.trunc(value))
  let hash = 0
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

/** Pick a palette from a seed. The same seed always gets the same palette. */
export function pickPalette(seed: string | number): Palette {
  return PALETTES[toSeed(seed) % PALETTES.length]
}

/**
 * The colour, pattern and pattern size of a trip: the same on its card and
 * its page. Use with <Pattern name={pattern} seed={tripId} scale={patternScale} />.
 */
export function getTripTheme(tripId: number): {
  palette: Palette
  pattern: PatternName
  patternScale: number
} {
  return {
    palette: pickPalette(tripId),
    pattern: pickPattern(tripId),
    patternScale: pickPatternScale(tripId),
  }
}
