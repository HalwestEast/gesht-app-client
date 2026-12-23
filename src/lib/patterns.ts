/*
 * Repeating background patterns, in the spirit of Hero Patterns
 * (heropatterns.com), but drawn from scratch for gesht, so no credit is needed.
 *
 * Each pattern is one small SVG "tile" that repeats seamlessly. The tiles are
 * black; <Pattern> (components/pop/Pattern.tsx) uses them as a CSS mask, so
 * on screen they take whatever text colour you give them.
 */

export interface PatternTile {
  /** CSS url(...) value holding the SVG */
  image: string
  width: number
  height: number
}

const STROKE = "fill='none' stroke='black'"

function tile(width: number, height: number, shapes: string): PatternTile {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'>${shapes}</svg>`
  return {
    image: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    width,
    height,
  }
}

export const PATTERNS = {
  dots: tile(
    16,
    16,
    "<circle cx='4' cy='4' r='1.7'/><circle cx='12' cy='12' r='1.7'/>",
  ),
  stripes: tile(
    12,
    12,
    `<path ${STROKE} stroke-width='2.5' d='M-3 3l6-6M0 12L12 0M9 15l6-6'/>`,
  ),
  zigzag: tile(
    20,
    12,
    `<path ${STROKE} stroke-width='2' stroke-linejoin='round' d='M0 9l5-5 5 5 5-5 5 5'/>`,
  ),
  waves: tile(
    24,
    12,
    `<path ${STROKE} stroke-width='2' d='M0 6q6-6 12 0t12 0'/>`,
  ),
  plus: tile(
    20,
    20,
    `<path ${STROKE} stroke-width='2.2' stroke-linecap='round' d='M10 5.5v9M5.5 10h9'/>`,
  ),
  rings: tile(
    22,
    22,
    `<circle ${STROKE} stroke-width='2' cx='11' cy='11' r='5'/>`,
  ),
  triangles: tile(24, 22, "<path d='M12 6l5.5 9.5h-11z'/>"),
  diamonds: tile(18, 18, "<path d='M9 3l6 6-6 6-6-6z'/>"),
  grid: tile(18, 18, `<path ${STROKE} stroke-width='1.5' d='M18 .75H.75V18'/>`),
  confetti: tile(
    44,
    44,
    "<rect x='5' y='8' width='8' height='3' rx='1.5' transform='rotate(-25 9 9.5)'/>" +
      "<circle cx='32' cy='9' r='2.2'/><path d='M23 28l3.5 6h-7z'/>" +
      "<rect x='30' y='32' width='8' height='3' rx='1.5' transform='rotate(35 34 33.5)'/>" +
      "<circle cx='10' cy='33' r='1.8'/>",
  ),
  bubbles: tile(
    36,
    36,
    `<circle cx='9' cy='9' r='3.5'/><circle ${STROKE} stroke-width='2' cx='27' cy='22' r='6'/><circle cx='10' cy='28' r='2'/>`,
  ),
} satisfies Record<string, PatternTile>

export type PatternName = keyof typeof PATTERNS

export const PATTERN_NAMES = Object.keys(PATTERNS) as Array<PatternName>

/** Pick a pattern from a number (e.g. a trip id). The same seed always gets the same pattern. */
export function pickPattern(seed: number): PatternName {
  return PATTERN_NAMES[Math.abs(Math.trunc(seed)) % PATTERN_NAMES.length]
}
