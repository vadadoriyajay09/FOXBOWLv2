/**
 * A simplified, flat outline of India with the road route from Darbhanga (Bihar) to Surat (Gujarat).
 * Coordinates are [longitude, latitude], projected flat (equirectangular) into a 300 x 300 box.
 * Animate `[data-route]` with strokeDashoffset 1 -> 0 (pathLength 1) to draw the route, and move
 * `[data-route-dot]` along it with `routePoint`.
 */
const P = ([lon, lat]: [number, number]) => [(lon - 67.6) * 10, (37.4 - lat) * 10] as const
const path = (pts: [number, number][], close = false) => pts.map((p, i) => `${i ? 'L' : 'M'}${P(p)[0].toFixed(1)} ${P(p)[1].toFixed(1)}`).join(' ') + (close ? ' Z' : '')

// a stylised border: north, along Nepal and Bhutan, the north-east, round Bangladesh, then the coast
const OUTLINE: [number, number][] = [
  [74.5, 37.0], [76.0, 36.6], [78.0, 35.5], [79.9, 34.2], [79.0, 32.6], [78.8, 31.2], [80.2, 30.3], [80.1, 28.8], [82.0, 27.5],
  [84.0, 27.4], [85.5, 26.7], [88.0, 26.4], [88.2, 27.6], [88.9, 27.3], [89.8, 26.8], [92.0, 26.9], [92.0, 27.8], [94.5, 29.2],
  [96.0, 29.4], [97.3, 28.2], [96.4, 27.2], [95.2, 26.6], [94.5, 25.4], [94.2, 23.9], [93.3, 22.0], [92.6, 21.9], [92.3, 23.7],
  [91.7, 22.9], [91.2, 23.7], [92.0, 24.9], [90.0, 25.2], [89.8, 25.9], [88.5, 26.0], [88.1, 25.0], [88.9, 23.8], [88.9, 21.6],
  [87.0, 21.4], [86.0, 20.0], [84.8, 19.2], [83.3, 17.7], [82.3, 16.6], [81.3, 16.3], [80.3, 15.5], [80.1, 13.5], [79.9, 12.0],
  [79.8, 10.3], [79.3, 10.2], [78.9, 9.2], [77.5, 8.1], [76.6, 8.9], [76.2, 10.0], [75.6, 11.7], [74.8, 12.9], [74.1, 14.8],
  [73.4, 16.5], [72.9, 18.9], [72.8, 20.4], [72.6, 21.4], [72.2, 22.2], [72.5, 21.0], [70.9, 20.7], [69.0, 22.3], [69.5, 22.8],
  [68.4, 23.6], [68.7, 24.3], [71.0, 24.4], [70.1, 25.7], [70.6, 27.8], [72.0, 28.5], [73.4, 29.9], [74.6, 31.0], [74.5, 32.6],
  [74.0, 34.0], [73.8, 34.8],
]
/** Darbhanga, Patna, Varanasi, Prayagraj, Rewa, Bhopal, Indore, Vadodara, Surat */
const ROUTE: [number, number][] = [
  [85.9, 26.15], [85.14, 25.6], [82.97, 25.32], [81.85, 25.44], [81.3, 24.5], [77.4, 23.26], [75.86, 22.72], [73.18, 22.3], [72.83, 21.17],
]
export const MAP_FROM = P(ROUTE[0])
export const MAP_TO = P(ROUTE[ROUTE.length - 1])

export function IndiaMap({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label="Map of India: the route from Darbhanga in Bihar to Surat in Gujarat, about 1,900 km" className={`overflow-visible ${className}`}>
      <path d={path(OUTLINE, true)} fill="rgba(51,32,26,0.05)" stroke="rgba(51,32,26,0.35)" strokeWidth="1.2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {/* the whole route, faint, then the part already driven (drawn by scroll) */}
      <path d={path(ROUTE)} fill="none" stroke="rgba(51,32,26,0.18)" strokeWidth="2" strokeDasharray="3 4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path data-route d={path(ROUTE)} pathLength={1} fill="none" stroke="var(--color-fox-500)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" vectorEffect="non-scaling-stroke" />
      <circle cx={MAP_FROM[0]} cy={MAP_FROM[1]} r="4" fill="var(--color-cocoa-700)" />
      <circle cx={MAP_TO[0]} cy={MAP_TO[1]} r="4" fill="var(--color-cocoa-700)" />
      <text x={MAP_FROM[0] + 8} y={MAP_FROM[1] - 6} className="fill-cocoa-900 text-[15px] font-medium">Darbhanga</text>
      <text x={MAP_TO[0] - 4} y={MAP_TO[1] + 20} textAnchor="middle" className="fill-cocoa-900 text-[15px] font-medium">Surat</text>
      <circle data-route-dot data-anim cx="0" cy="0" r="5.5" fill="var(--color-fox-500)" stroke="#fff" strokeWidth="2" style={{ transform: `translate(${MAP_TO[0]}px, ${MAP_TO[1]}px)` }} />
    </svg>
  )
}

/** A point along the route at progress t (0..1), in the map's own units. */
export function routePoint(route: SVGPathElement, t: number) {
  const p = route.getPointAtLength(route.getTotalLength() * t)
  return { x: p.x, y: p.y }
}
