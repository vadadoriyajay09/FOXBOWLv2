// Lenis smooth scroll. Its frame loop is its own requestAnimationFrame on pages without the story,
// and GSAP's ticker once the home story has loaded GSAP (see lib/scrollSync.ts), so the scroll
// position and the scrubbed story timelines always update in the same frame.
import Lenis from 'lenis'
import { prefersReducedMotion } from './motion'
import { frameDriver, onFrameDriverChange, onSmoothScroll } from './scrollSync'

let lenis: Lenis | null = null
let raf = 0
let onTick: ((time: number) => void) | null = null
let stopWatching: (() => void) | null = null

function startLoop() {
  stopLoop()
  const driver = frameDriver()
  if (driver) {
    // always the page clock: GSAP's ticker time starts at 0 when GSAP loads, which would send Lenis's
    // clock backwards when it switches loops (and freeze the scroll)
    onTick = () => lenis?.raf(performance.now())
    driver.add(onTick)
  } else {
    const loop = (t: number) => {
      lenis?.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
  }
}

function stopLoop() {
  cancelAnimationFrame(raf)
  raf = 0
  if (onTick) frameDriver()?.remove(onTick)
  onTick = null
}

export function initLenis() {
  if (lenis || prefersReducedMotion()) return lenis
  // lerp (not a fixed-duration tween): every wheel tick eases toward the new target at the same rate,
  // instead of restarting a 1s+ curve that lurches forward on each tick
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 })
  lenis.on('scroll', onSmoothScroll)
  startLoop()
  stopWatching = onFrameDriverChange(startLoop)
  return lenis
}

export function destroyLenis() {
  stopWatching?.()
  stopWatching = null
  stopLoop()
  lenis?.destroy()
  lenis = null
}

export function getLenis() {
  return lenis
}

/** Glide to an in-page anchor like "#faq" (below the fixed header). */
export function scrollToHash(hash: string, immediate = false) {
  const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
  if (!el) return false
  if (lenis) lenis.scrollTo(el, { offset: -72, immediate, duration: 1.4 })
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72 })
  return true
}

/** Jump to top instantly (route changes). Falls back to native scroll when Lenis is off. */
export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo(0, 0)
}
