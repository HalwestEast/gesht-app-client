/*
 * Background patterns. gesht uses one: "topography", contour lines like on a
 * hiking map, in the spirit of the "Topography" pattern from Hero Patterns
 * (heropatterns.com) but generated here from scratch, so no credit is needed.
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

export const PATTERNS = {
  topography: topographyTile(),
} satisfies Record<string, PatternTile>

export type PatternName = keyof typeof PATTERNS

export const PATTERN_NAMES = Object.keys(PATTERNS) as Array<PatternName>

/** Pick a pattern from a number (e.g. a trip id). The same seed always gets the same pattern. */
export function pickPattern(seed: number): PatternName {
  return PATTERN_NAMES[Math.abs(Math.trunc(seed)) % PATTERN_NAMES.length]
}
