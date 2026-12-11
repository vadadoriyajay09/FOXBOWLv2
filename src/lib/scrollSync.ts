/**
 * Tiny bridge between smooth scrolling (every page) and GSAP ScrollTrigger (home story only), so
 * pages without the story never download GSAP. lib/gsap.ts registers itself here on load:
 * - ScrollTrigger hears every smooth-scroll frame, and can be re-measured on route changes;
 * - GSAP's ticker becomes Lenis's frame loop, so the scroll position and every scrubbed timeline
 *   move in the same animation frame (two separate rAF loops drift a frame apart and jitter).
 */
type Triggers = { refresh: () => void; update: () => void }
export type FrameDriver = { add: (cb: (time: number) => void) => void; remove: (cb: (time: number) => void) => void }

let triggers: Triggers | null = null
let driver: FrameDriver | null = null
const scrollListeners = new Set<() => void>()
const driverListeners = new Set<() => void>()

export function registerScrollTrigger(st: Triggers, ticker: FrameDriver) {
  triggers = st
  scrollListeners.add(st.update)
  driver = ticker
  driverListeners.forEach(l => l())
}

/** Re-measure ScrollTriggers if the story code is loaded; no-op otherwise. */
export const refreshTriggers = () => triggers?.refresh()

export const onSmoothScroll = () => scrollListeners.forEach(l => l())

/** GSAP's ticker once GSAP is loaded (time in seconds), else null. */
export const frameDriver = () => driver
export function onFrameDriverChange(l: () => void) {
  driverListeners.add(l)
  return () => void driverListeners.delete(l)
}
