/*
 * Background patterns in the spirit of Hero Patterns (heropatterns.com), but
 * drawn here from scratch, so no credit is needed: "topography" (contour lines
 * like on a hiking map) and a set of geometric shapes.
 *
 * A pattern is one SVG "tile" that repeats seamlessly. The tile is black;
 * <Pattern> (components/pop/Pattern.tsx) uses it as a CSS mask, so on screen
 * it takes whatever text colour you give it.
 */

export interface PatternTile {
  /** CSS url(...) value holding the SVG */
  image: string
  width: number
  height: number
}

function tile(width: number, height: number, shapes: string): PatternTile {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'>${shapes}</svg>`
  // Escape only what a CSS url("...") needs, which keeps the data much smaller
  // than encodeURIComponent would (the topography tile has a lot of numbers)
  const escaped = svg
    .replace(/%/g, '%25')
    .replace(/#/g, '%23')
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E')
  return { image: `url("data:image/svg+xml,${escaped}")`, width, height }
}

// ── Topography ──────────────────────────────────────────────────────────────

const TOPO_SIZE = 300

/**
 * The "hills" on one tile: [x, y, number of rings, smallest radius, gap
 * between rings, wobble]. They are spaced so their rings never touch.
 */
const HILLS: Array<[number, number, number, number, number, number]> = [
  [75, 85, 6, 7, 9, 1],
  [225, 70, 5, 8, 9, 2.3],
  [160, 215, 6, 6, 9, 3.7],
  [290, 230, 4, 8, 9, 5.1],
  [30, 175, 2, 5, 8, 6.4],
  [140, 20, 2, 5, 8, 7.9],
]

/** One wobbly closed contour line, as an SVG path. */
function contour(cx: number, cy: number, radius: number, wobble: number) {
  // Bigger rings need more points to stay smooth
  const count = Math.max(12, Math.round(radius / 2))
  const points = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2
    // A few overlapping waves make the circle look like a hill's outline
    const r =
      radius *
      (1 +
        0.14 * Math.sin(2 * angle + wobble) +
        0.08 * Math.sin(3 * angle + 2.1 * wobble) +
        0.04 * Math.sin(5 * angle + 0.7 * wobble))
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]
  })

  // Smooth curve: go from midpoint to midpoint, using each point as the bend
  const mid = (a: Array<number>, b: Array<number>) => [
    Math.round((a[0] + b[0]) / 2),
    Math.round((a[1] + b[1]) / 2),
  ]
  const start = mid(points[count - 1], points[0])
  let d = `M${start[0]} ${start[1]}`
  points.forEach((p, i) => {
    const end = mid(p, points[(i + 1) % count])
    d += `Q${Math.round(p[0])} ${Math.round(p[1])} ${end[0]} ${end[1]}`
  })
  return d + 'Z'
}

function topographyTile(): PatternTile {
  let d = ''
  for (const [x, y, rings, smallest, gap, wobble] of HILLS) {
    // The outer ring's size, wobble included
    const outer = (smallest + (rings - 1) * gap) * 1.3
    // A hill poking out of one edge is drawn again just past the opposite
    // edge, so the tiles join up without seams
    const xs = [x]
    if (x - outer < 0) xs.push(x + TOPO_SIZE)
    if (x + outer > TOPO_SIZE) xs.push(x - TOPO_SIZE)
    const ys = [y]
    if (y - outer < 0) ys.push(y + TOPO_SIZE)
    if (y + outer > TOPO_SIZE) ys.push(y - TOPO_SIZE)

    for (const cx of xs) {
      for (const cy of ys) {
        for (let ring = 0; ring < rings; ring++) {
          // Each ring's wobble drifts a little, like real contour lines
          d += contour(cx, cy, smallest + ring * gap, wobble + ring * 0.25)
        }
      }
    }
  }
  return tile(
    TOPO_SIZE,
    TOPO_SIZE,
    `<path fill='none' stroke='black' stroke-width='1.4' d='${d}'/>`,
  )
}

// ── The pattern library ─────────────────────────────────────────────────────

const STROKE = "fill='none' stroke='black'"

/**
 * Every pattern, as [width, height, shapes]. The order is mixed on purpose:
 * trips pick a pattern by `id % count`, so neighbouring trips get very
 * different shapes.
 */
export const PATTERNS = {
  topography: topographyTile(),
  dots: tile(
    16,
    16,
    "<circle cx='4' cy='4' r='1.7'/><circle cx='12' cy='12' r='1.7'/>",
  ),
  waves: tile(
    24,
    12,
    `<path ${STROKE} stroke-width='2' d='M0 6q6-6 12 0t12 0'/>`,
  ),
  // Pointy-top honeycomb: one hexagon plus the edge that joins the next row
  hexagons: tile(
    26,
    45,
    `<path ${STROKE} stroke-width='1.5' d='M13 0L26 7.5V22.5L13 30L0 22.5V7.5ZM13 30V45'/>`,
  ),
  stripes: tile(
    12,
    12,
    `<path ${STROKE} stroke-width='2.5' d='M-3 3l6-6M0 12L12 0M9 15l6-6'/>`,
  ),
  // Two four-pointed stars and two specks
  sparkles: tile(
    32,
    32,
    "<path d='M8 3L9.3 7.2L13.5 8.5L9.3 9.8L8 14L6.7 9.8L2.5 8.5L6.7 7.2Z'/>" +
      "<path d='M24 19.5L24.9 22.1L27.5 23L24.9 23.9L24 26.5L23.1 23.9L20.5 23L23.1 22.1Z'/>" +
      "<circle cx='24' cy='6' r='1'/><circle cx='6' cy='26' r='1.2'/>",
  ),
  zigzag: tile(
    20,
    12,
    `<path ${STROKE} stroke-width='2' stroke-linejoin='round' d='M0 9l5-5 5 5 5-5 5 5'/>`,
  ),
  // A brick wall: two rows, the joints shifted by half a brick
  bricks: tile(
    32,
    16,
    `<path ${STROKE} stroke-width='1.5' d='M0 .75h32M0 8.75h32M.75 .75v8M16.75 8.75v7.25'/>`,
  ),
  rings: tile(
    22,
    22,
    `<circle ${STROKE} stroke-width='2' cx='11' cy='11' r='5'/>`,
  ),
  wiggle: tile(
    16,
    10,
    `<path ${STROKE} stroke-width='1.8' d='M0 5c2.7-4 5.3-4 8 0s5.3 4 8 0'/>`,
  ),
  diamonds: tile(18, 18, "<path d='M9 3l6 6-6 6-6-6z'/>"),
  // Fish scales: rows of half circles, every other row shifted
  scales: tile(
    20,
    20,
    `<path ${STROKE} stroke-width='1.5' d='M0 10a10 10 0 0 1 20 0M-10 20a10 10 0 0 1 20 0M10 20a10 10 0 0 1 20 0'/>`,
  ),
  plus: tile(
    20,
    20,
    `<path ${STROKE} stroke-width='2.2' stroke-linecap='round' d='M10 5.5v9M5.5 10h9'/>`,
  ),
  // Overlapping circles: one in the middle, quarters in the corners
  overlap: tile(
    20,
    20,
    [
      [10, 10],
      [0, 0],
      [20, 0],
      [0, 20],
      [20, 20],
    ]
      .map(
        ([cx, cy]) =>
          `<circle ${STROKE} stroke-width='1.2' cx='${cx}' cy='${cy}' r='10'/>`,
      )
      .join(''),
  ),
  triangles: tile(24, 22, "<path d='M12 6l5.5 9.5h-11z'/>"),
  crosshatch: tile(
    12,
    12,
    `<path ${STROKE} stroke-width='1.2' d='M-3 3l6-6M0 12L12 0M9 15l6-6M-3 9l6 6M0 0l12 12M9-3l6 6'/>`,
  ),
  grid: tile(18, 18, `<path ${STROKE} stroke-width='1.5' d='M18 .75H.75V18'/>`),
  bubbles: tile(
    36,
    36,
    `<circle cx='9' cy='9' r='3.5'/><circle ${STROKE} stroke-width='2' cx='27' cy='22' r='6'/><circle cx='10' cy='28' r='2'/>`,
  ),
  confetti: tile(
    44,
    44,
    "<rect x='5' y='8' width='8' height='3' rx='1.5' transform='rotate(-25 9 9.5)'/>" +
      "<circle cx='32' cy='9' r='2.2'/><path d='M23 28l3.5 6h-7z'/>" +
      "<rect x='30' y='32' width='8' height='3' rx='1.5' transform='rotate(35 34 33.5)'/>" +
      "<circle cx='10' cy='33' r='1.8'/>",
  ),
} satisfies Record<string, PatternTile>

export type PatternName = keyof typeof PATTERNS

export const PATTERN_NAMES = Object.keys(PATTERNS) as Array<PatternName>

/** Pick a pattern from a number (e.g. a trip id). The same seed always gets the same pattern. */
export function pickPattern(seed: number): PatternName {
  return PATTERN_NAMES[Math.abs(Math.trunc(seed)) % PATTERN_NAMES.length]
}

/** Sizes to draw a pattern at (1 = the tile's own size) */
const PATTERN_SCALES = [0.85, 1, 1.25, 1.6]

/**
 * Pick a size for a pattern from a number. It's mixed differently from
 * pickPattern, so the same pattern also shows up at different sizes.
 */
export function pickPatternScale(seed: number): number {
  const n = Math.abs(Math.trunc(seed))
  return PATTERN_SCALES[(n * 7 + 1) % PATTERN_SCALES.length]
}
