import { useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { V2_COPY } from '../v2/config'
import { useSceneNear } from '../sequence/registry'
import { useStory } from '../StoryContext'
import { useSceneTimeline } from '../useSceneTimeline'
import { BigWord } from '../parts/BigWord'
import { IndiaMap, routePoint } from '../parts/IndiaMap'
import { LoadedTruck, TRUCK_LEFT_VW, TRUCK_W_VW } from '../parts/LoadedTruck'
import { Road } from '../parts/Road'
import { wheelTurn } from '../parts/TruckWheels'

const COPY = V2_COPY.journey
const km = (n: number) => Math.round(n).toLocaleString('en-IN')

/**
 * Story v2, scene 5: the journey. It takes over from scene 4's truck where it stands, moves it to the
 * middle and drives it west: the road's centre line and kilometre posts stream past, the load
 * bounces gently, a counter runs 0 -> 1,900 KM and the route draws itself across a map of India.
 * "BIHAR → SURAT" drifts behind (still on phones).
 */
export function V2Journey() {
  const ref = useRef<HTMLElement>(null)
  const { reduced } = useStory()
  const load = useSceneNear('journey') || reduced

  useSceneTimeline('journey', ref, (tl, { scene, isMobile, inFrac }) => {
    const q = gsap.utils.selector(scene)
    const mode = isMobile ? 'mobile' : 'desktop'
    const toCentre = ((100 - TRUCK_W_VW[mode]) / 2 - TRUCK_LEFT_VW[mode]) / TRUCK_W_VW[mode]

    // same truck, same place as scene 4: the fade-in is invisible except for what is new
    tl.fromTo(q('[data-stage]'), { opacity: 0 }, { opacity: 1, duration: inFrac, ease: 'none' }, 0)
    tl.fromTo(q('[data-truck]'), { xPercent: 0 }, { xPercent: toCentre * 100, duration: 0.14, ease: 'power2.inOut' }, inFrac)
    tl.fromTo(q('[data-road]'), { opacity: 0 }, { opacity: 1, duration: 0.06, ease: 'power1.inOut' }, inFrac)
    if (!isMobile) tl.fromTo(q('[data-bigword]'), { xPercent: 22 }, { xPercent: -22, duration: 1, ease: 'none' }, 0)
    tl.fromTo(q('[data-bigword]'), { opacity: 0 }, { opacity: 1, duration: 0.08 }, inFrac)

    // driving west: the road streams past (dashes fast, posts slower), the load bounces
    tl.fromTo(q('[data-road-dashes]'), { xPercent: 0 }, { xPercent: -75, duration: 1 - inFrac, ease: 'power1.in' }, inFrac)
    tl.fromTo(q('[data-road-posts]'), { xPercent: 0 }, { xPercent: -50, duration: 1 - inFrac, ease: 'power1.in' }, inFrac)
    // wheels: the ground passes under them for two reasons at once (the truck moving to the centre, and
    // the road streaming past: 75% of an 800vw strip = 600vw), so their angle is the SUM of both moves,
    // each with the same ease and timing as the move itself: the tyres never slide
    const wheels = q('[data-wheel]')
    const roll = { centre: 0, road: 0 }
    const turn = () => gsap.set(wheels, { rotation: roll.centre + roll.road })
    tl.fromTo(roll, { centre: 0 }, { centre: wheelTurn(toCentre), duration: 0.14, ease: 'power2.inOut', onUpdate: turn }, inFrac)
    tl.fromTo(roll, { road: 0 }, { road: wheelTurn(600 / TRUCK_W_VW[mode]), duration: 1 - inFrac, ease: 'power1.in', onUpdate: turn }, inFrac)
    tl.fromTo(q('[data-truck-load]'), { y: 0 }, { y: -2.5, duration: 0.018, repeat: 41, yoyo: true, ease: 'sine.inOut' }, inFrac + 0.1)

    // the counter and the route
    tl.fromTo(q('[data-counter]'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, inFrac + 0.04)
    tl.fromTo(q('[data-map]'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, inFrac + 0.07)
    const value = q('[data-km]')[0]
    const route = q('[data-route]')[0] as unknown as SVGPathElement
    const dot = q('[data-route-dot]')[0] as unknown as SVGCircleElement
    const p = { t: 0 }
    tl.fromTo(
      p,
      { t: 0 },
      {
        t: 1,
        duration: 0.72,
        ease: 'none',
        onUpdate: () => {
          value.textContent = km(p.t * COPY.km)
          const pt = routePoint(route, p.t)
          dot.style.transform = `translate(${pt.x}px, ${pt.y}px)`
        },
      },
      inFrac + 0.12,
    )
    tl.fromTo(route, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.72, ease: 'none' }, inFrac + 0.12)
  })

  return (
    <section ref={ref} aria-label="The truck drives about 1,900 km from Darbhanga in Bihar to Surat in Gujarat" className={`overflow-hidden ${reduced ? 'relative h-[100svh] bg-cream-100' : 'pointer-events-none absolute inset-0'}`}>
      <div data-stage data-anim className={`absolute inset-0 bg-cream-100 ${reduced ? '' : 'opacity-0'}`}>
        <BigWord text={COPY.bigWord} className="top-[21svh] md:top-[22svh]" />

        <div data-road data-anim className="absolute inset-0">
          <Road className="bottom-[30svh] h-[8svh] md:bottom-[11svh] md:h-[9svh]" />
        </div>
        {/* reduced motion: the truck stands in the middle of the road */}
        <LoadedTruck load={load} className={reduced ? '!left-[4vw] md:!left-[21vw]' : ''} />

        <div data-counter data-anim className="absolute left-[6vw] top-[13svh] md:left-[8vw] md:top-[15svh]">
          <p className="eyebrow text-fox-600">{COPY.eyebrow}</p>
          <p className="mt-2 font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-none tracking-[-0.02em] text-cocoa-900 tabular-nums">
            <span data-km>{km(COPY.km)}</span> <span className="text-[0.45em] tracking-normal">{COPY.unit}</span>
          </p>
          <p className="mt-2 max-w-[16rem] text-sm text-ink-soft md:text-base">{COPY.route}</p>
        </div>

        <div data-map data-anim className="absolute bottom-[12svh] right-[5vw] w-[50vw] md:bottom-auto md:right-[6vw] md:top-[11svh] md:w-[min(20vw,280px)]">
          <IndiaMap className="h-auto w-full" />
        </div>
      </div>
    </section>
  )
}
