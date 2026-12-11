// Single place where GSAP plugins are registered. Import gsap/ScrollTrigger from here, not from 'gsap'.
// Only the home story imports this module, so other pages never download GSAP.
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { registerScrollTrigger } from './scrollSync'

gsap.registerPlugin(ScrollTrigger)
gsap.defaults({ ease: 'power2.out' })
// Mobile URL-bar show/hide must not re-measure pins mid-scroll.
ScrollTrigger.config({ ignoreMobileResize: true })
// Lenis drives the scroll from GSAP's ticker; lag smoothing would make the two disagree after a slow frame.
gsap.ticker.lagSmoothing(0)
registerScrollTrigger(
  { refresh: () => ScrollTrigger.refresh(), update: () => ScrollTrigger.update() },
  { add: cb => gsap.ticker.add(cb), remove: cb => gsap.ticker.remove(cb) },
)

export { gsap, ScrollTrigger }
