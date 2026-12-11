import { useRef } from 'react'
import { gsap } from '@/lib/gsap'
import truck from '@/assets/cutouts/truck.webp'
import sack from '@/assets/cutouts/sack.webp'
import { LOAD_SACK_W, LOAD_SACKS, SACK, TRUCK, TRUCK_BED, V2_COPY } from '../v2/config'
import { useSceneNear } from '../sequence/registry'
import { useStory } from '../StoryContext'
import { fromToAll, useSceneTimeline } from '../useSceneTimeline'
import { BigWord } from '../parts/BigWord'
import { Cutout } from '../parts/Cutout'
import { SceneText } from '../parts/SceneText'
import { TruckWheels, wheelTurn } from '../parts/TruckWheels'

/** the sack's height in truck heights */
const SACK_H = (LOAD_SACK_W * (SACK.h / SACK.w) * TRUCK.w) / TRUCK.h
/** the sacks are lifted until their bottom clears the cab roof (v 0.08) */
const LIFT_BOTTOM = -0.04

/**
 * Story v2, scene 4: loading. The truck rolls in from the left and stops; a crane cable comes down
 * for each of the three sacks waiting beside it, lifts it over the cab and lowers it into the bed,
 * where it settles and the truck dips a little under the weight. "LOADING" drifts behind.
 * The sacks stand BEHIND the truck picture, so the bed's side wall hides their lower half.
 */
export function V2Load() {
  const ref = useRef<HTMLElement>(null)
  const { reduced } = useStory()
  const load = useSceneNear('load') || reduced

  useSceneTimeline('load', ref, (tl, { scene, inFrac }) => {
    const q = gsap.utils.selector(scene)
    const body = q('[data-truck-body]')
    const sacks = q('[data-load-sack]')

    tl.fromTo(q('[data-bg]'), { opacity: 0 }, { opacity: 1, duration: inFrac, ease: 'power1.inOut' }, 0)
    tl.fromTo(q('[data-yard]'), { opacity: 0 }, { opacity: 1, duration: inFrac, ease: 'power1.inOut' }, inFrac * 0.4)
    tl.fromTo(q('[data-bigword]'), { opacity: 0, xPercent: 8 }, { opacity: 1, xPercent: -8, duration: 1, ease: 'none' }, inFrac * 0.4)

    // the truck rolls in and brakes: a small nose dip, then it rocks back
    tl.fromTo(body, { xPercent: -140 }, { xPercent: 0, duration: 0.2, ease: 'power3.out' }, inFrac * 0.5)
    // the wheels roll the same distance (same ease, same time), so they never slide; they stop at 0deg,
    // where scene 5's wheels take over
    tl.fromTo(q('[data-wheel]'), { rotation: -wheelTurn(1.4) }, { rotation: 0, duration: 0.2, ease: 'power3.out' }, inFrac * 0.5)
    tl.to(body, { rotation: 0.6, duration: 0.02, ease: 'power1.out', transformOrigin: '80% 95%' }, inFrac * 0.5 + 0.17)
    tl.to(body, { rotation: 0, duration: 0.04, ease: 'back.out(3)' }, inFrac * 0.5 + 0.19)
    tl.fromTo(q('[data-eyebrow]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.05, ease: 'power2.out' }, 0.2)
    fromToAll(tl, q('[data-title] [data-word]'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.05, stagger: 0.012, ease: 'power2.out' }, 0.22)

    // the crane: one sack after another
    const start = 0.28
    const slot = 0.2
    sacks.forEach((el, i) => {
      const s = LOAD_SACKS[i]
      const rig = el.querySelector('[data-rig]')
      // offsets in the sack's own size: xPercent of its width, yPercent of its height
      const dx = ((s.from.u - s.bed) / LOAD_SACK_W) * 100
      const dy = ((s.from.v - TRUCK_BED.floor) / SACK_H) * 100
      const lift = ((LIFT_BOTTOM - TRUCK_BED.floor) / SACK_H) * 100
      const t = start + i * slot

      tl.fromTo(rig, { yPercent: -260, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.035, ease: 'power2.out' }, t)
      tl.fromTo(el, { yPercent: dy }, { yPercent: lift, duration: 0.05, ease: 'power2.inOut' }, t + 0.035)
      tl.fromTo(el, { xPercent: dx }, { xPercent: 0, duration: 0.055, ease: 'power2.inOut' }, t + 0.075)
      tl.to(el, { yPercent: 0, duration: 0.04, ease: 'power2.in' }, t + 0.125)
      // it lands: a small settle, and the truck (with what is already on it) dips under the weight
      const loaded = [body, ...sacks.slice(0, i + 1)]
      tl.to(el, { yPercent: -4, duration: 0.01, ease: 'power1.out' }, t + 0.165)
      tl.to(el, { yPercent: 0, duration: 0.012, ease: 'power1.in' }, t + 0.175)
      tl.to(loaded, { y: 3, duration: 0.01, ease: 'power1.out' }, t + 0.165)
      tl.to(loaded, { y: 0, duration: 0.025, ease: 'back.out(2)' }, t + 0.175)
      tl.to(rig, { yPercent: -260, opacity: 0, duration: 0.03, ease: 'power2.in' }, t + 0.18)
    })
  })

  return (
    <section ref={ref} aria-label="The makhana is loaded onto a truck, sack by sack" className={`overflow-hidden ${reduced ? 'relative h-[100svh] bg-cream-100' : 'pointer-events-none absolute inset-0'}`}>
      {!reduced && <div data-bg data-anim className="absolute inset-0 bg-cream-100 opacity-0" />}
      <BigWord text={V2_COPY.load.bigWord} className="top-[16svh] md:top-[14svh]" />

      <div data-yard data-anim className="absolute inset-0">
        {/* the ground line the truck stands on */}
        <div aria-hidden className="absolute inset-x-0 bottom-[38svh] h-px bg-cocoa-900/15 md:bottom-[20svh]" />

        {/* the truck's box: the sacks and the crane rigs share its coordinates */}
        <div data-truck className="absolute bottom-[38svh] left-[4vw] w-[92vw] md:bottom-[20svh] md:left-[8vw] md:w-[58vw]" style={{ aspectRatio: `${TRUCK.w} / ${TRUCK.h}`, translate: `0 ${(1 - TRUCK_BED.ground) * 100}%` /* wheels on the ground line */ }}>
          {LOAD_SACKS.map((s, i) => (
            <div
              key={i}
              data-load-sack
              data-anim
              className="absolute"
              style={{ left: `${(s.bed - LOAD_SACK_W / 2) * 100}%`, width: `${LOAD_SACK_W * 100}%`, top: `${(TRUCK_BED.floor - SACK_H) * 100}%`, height: `${SACK_H * 100}%` }}
            >
              <Cutout src={sack} load={load} width={SACK.w} height={SACK.h} className="absolute inset-0 h-full w-full" />
              {/* crane rig (in front of the sack): the cable from above, a hook and a two-strap sling to the sack's neck */}
              <div data-rig data-anim aria-hidden className={`absolute inset-x-0 bottom-[78%] h-full ${reduced ? 'hidden' : 'opacity-0'}`}>
                <div className="absolute bottom-[12%] left-1/2 h-[1000%] w-[2px] -ml-px bg-cocoa-900/70" />
                <div className="absolute bottom-[8%] left-1/2 h-[6%] w-[9%] -ml-[4.5%] rounded-sm bg-cocoa-900" />
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[10%] w-full overflow-visible">
                  <path d="M50 0 L18 100 M50 0 L82 100" stroke="#33201a" strokeWidth="2.2" vectorEffect="non-scaling-stroke" fill="none" />
                </svg>
              </div>
            </div>
          ))}
          <div data-truck-body data-anim className="absolute inset-0">
            <div aria-hidden className="absolute inset-x-[2%] bottom-[0%] h-[8%] rounded-[50%] bg-cocoa-900/30 blur-lg" />
            <Cutout src={truck} load={load} width={TRUCK.w} height={TRUCK.h} alt="" className="absolute inset-0 h-full w-full" />
            <TruckWheels load={load} />
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-[16svh] px-6 text-center md:bottom-[6svh]">
        <p data-eyebrow data-reveal className="eyebrow text-fox-600">
          {V2_COPY.load.eyebrow}
        </p>
        <div data-title data-reveal>
          <SceneText text={V2_COPY.load.title} className="mx-auto mt-2 max-w-3xl text-[clamp(1.7rem,3.4vw,2.9rem)] leading-[1.08] text-cocoa-900" />
        </div>
      </div>
    </section>
  )
}
