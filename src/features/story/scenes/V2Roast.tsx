import { useRef } from 'react'
import { gsap } from '@/lib/gsap'
import kadai from '@/assets/cutouts/kadai-cutout.webp'
import makhana1 from '@/assets/cutouts/makhana-1.webp'
import makhana2 from '@/assets/cutouts/makhana-2.webp'
import makhana3 from '@/assets/cutouts/makhana-3.webp'
import makhana4 from '@/assets/cutouts/makhana-4.webp'
import { KADAI, KADAI_HEAP, MAKHANA, POP_SIZE, ROAST_POPS, ROAST_POPS_MOBILE, V2_COPY } from '../v2/config'
import { useSceneNear } from '../sequence/registry'
import { FILM } from '../sequence/frames'
import { scrubFrames, useFrameSequence } from '../sequence/useFrameSequence'
import { useStory } from '../StoryContext'
import { fromToAll, useSceneTimeline } from '../useSceneTimeline'
import { BigWord } from '../parts/BigWord'
import { Cutout } from '../parts/Cutout'
import { Film } from '../parts/Film'
import { Odometer, rollOdometer } from '../parts/Odometer'
import { SeedHeap } from '../parts/SeedHeap'
import { SceneText } from '../parts/SceneText'
import { TextScrim } from '../parts/Vignette'

const MAKHANA_SRC = [makhana1, makhana2, makhana3, makhana4]
/** height / width of the kadai box: converts kadai heights into the makhana's own size for yPercent */
const BOX_RATIO = KADAI.h / KADAI.w
/** where the makhana burst from: the middle of the pan */
const ORIGIN = { u: 0.5, v: 0.42 }
/** arcs stay below the header: the tallest one rises about 0.6 kadai heights above the pan */
const PEAK_SCALE = 0.42

/**
 * Story v2, scene 3: sun-dried and roasted.
 * 1. drying-timelapse (full bleed): the sun crosses the seeds on a bamboo mat; "2–3 days under the sun".
 * 2. Back to cream: the kadai slides in, still heaped with black seeds, and shakes as it heats.
 * 3. The pop: the black heap gives way to the white makhana underneath, and a burst of makhana
 *    flies up out of the pan and lands back on the pile.
 */
export function V2Roast() {
  const ref = useRef<HTMLElement>(null)
  const { reduced } = useStory()
  const load = useSceneNear('roast') || reduced
  const drying = useFrameSequence(FILM.drying, 'roast', { enabled: !reduced })

  useSceneTimeline('roast', ref, (tl, { scene, isMobile, inFrac }) => {
    const q = gsap.utils.selector(scene)

    // 1. drying in the sun (the film covers the sack scene)
    tl.fromTo(q('[data-film="drying"]'), { opacity: 0 }, { opacity: 1, duration: inFrac, ease: 'power1.inOut' }, 0)
    scrubFrames(tl, drying, 0, 0.42)
    tl.fromTo(q('[data-dry]'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.05, ease: 'power2.out' }, inFrac * 0.8)
    rollOdometer(tl, scene, inFrac * 0.8, 0.12)
    tl.to(q('[data-dry]'), { opacity: 0, y: -16, duration: 0.04, ease: 'power1.in' }, 0.34)

    // 2. back to the cream stage; the kadai slides in and heats up
    tl.fromTo(q('[data-bg]'), { opacity: 0 }, { opacity: 1, duration: 0.06, ease: 'power1.inOut' }, 0.38)
    tl.fromTo(q('[data-bigword]'), { opacity: 0, xPercent: 8 }, { opacity: 1, xPercent: -8, duration: 1 - 0.4, ease: 'none' }, 0.4)
    tl.fromTo(q('[data-kadai]'), { xPercent: 70, opacity: 0.01 }, { xPercent: 0, opacity: 1, duration: 0.12, ease: 'power3.out' }, 0.4)
    fromToAll(tl, q('[data-title] [data-word]'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.05, stagger: 0.012, ease: 'power2.out' }, 0.5)
    // the shake builds up as the pan gets hot
    const shake = q('[data-shake]')
    const steps = 8
    for (let i = 0; i < steps; i++) {
      const a = (0.35 + (0.65 * i) / steps) * (i % 2 ? -1 : 1)
      tl.to(shake, { x: a * 6, rotation: a * 0.7, duration: 0.012, ease: 'sine.inOut' }, 0.53 + i * 0.012)
    }
    tl.to(shake, { x: 0, rotation: 0, duration: 0.012, ease: 'sine.out' }, 0.53 + steps * 0.012)

    // 3. the pop
    const pop = 0.63
    tl.fromTo(q('[data-heap]'), { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.04, duration: 0.035, ease: 'power1.out', transformOrigin: '50% 40%' }, pop)
    tl.fromTo(q('[data-glow]'), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.02, ease: 'power2.out' }, pop)
    tl.to(q('[data-glow]'), { opacity: 0, duration: 0.06, ease: 'power1.in' }, pop + 0.02)
    tl.fromTo(shake, { y: 0 }, { y: -10, duration: 0.012, ease: 'power2.out' }, pop)
    tl.to(shake, { y: 0, duration: 0.03, ease: 'bounce.out' }, pop + 0.012)

    const count = isMobile ? ROAST_POPS_MOBILE : ROAST_POPS.length
    q('[data-pop]')
      .slice(0, count)
      .forEach((el, i) => {
        const p = ROAST_POPS[i]
        // offsets in the makhana's own size (xPercent / yPercent), so they hold at every screen size
        const size = POP_SIZE
        const dx = ((ORIGIN.u - p.u) / size) * 100
        const dy = (((ORIGIN.v - p.v) * BOX_RATIO) / size) * 100
        // the top of the arc: p.peak kadai heights above the middle of the pan
        const peak = (((ORIGIN.v - p.peak * PEAK_SCALE - p.v) * BOX_RATIO) / size) * 100
        const at = pop + (i % 4) * 0.006
        const up = 0.075 + (p.peak - 0.6) * 0.03
        const down = 0.07
        gsap.set(el, { opacity: 0 })
        tl.fromTo(el, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.02, immediateRender: false }, at)
        tl.fromTo(el, { xPercent: dx }, { xPercent: 0, duration: up + down, ease: 'none', immediateRender: false }, at)
        tl.fromTo(el, { yPercent: dy }, { yPercent: peak, duration: up, ease: 'power2.out', immediateRender: false }, at)
        tl.to(el, { yPercent: 0, duration: down, ease: 'power2.in' }, at + up)
        tl.fromTo(el, { rotation: 0 }, { rotation: p.rot, duration: up + down, ease: 'none', immediateRender: false }, at)
        // a small settle on the pile
        tl.to(el, { yPercent: -18, duration: 0.012, ease: 'power1.out' }, at + up + down)
        tl.to(el, { yPercent: 0, duration: 0.012, ease: 'power1.in' }, at + up + down + 0.012)
      })
  })

  const pops = ROAST_POPS.map((p, i) => ({ ...p, hideOnPhone: i >= ROAST_POPS_MOBILE }))

  return (
    <section ref={ref} aria-label="The seeds are sun-dried, then roasted in an iron kadai until they pop" className={`overflow-hidden ${reduced ? 'relative h-[100svh] bg-cream-100' : 'pointer-events-none absolute inset-0'}`}>
      {!reduced && (
        <>
          <Film canvasRef={drying.canvasRef} layer="drying" />
          <div data-dry data-anim className="absolute inset-x-0 bottom-0 opacity-0">
            <TextScrim />
            <div className="absolute bottom-[12svh] left-6 md:left-[8vw]">
              <p className="eyebrow text-fox-300">{V2_COPY.roast.dryEyebrow}</p>
              <Odometer text={V2_COPY.roast.dryCounter} className="mt-2 font-display text-[clamp(1.9rem,4vw,3.6rem)] leading-none text-cream-50" />
            </div>
          </div>
          <div data-bg data-anim className="absolute inset-0 bg-cream-100 opacity-0" />
        </>
      )}
      <BigWord text={V2_COPY.roast.bigWord} className="top-[24svh] md:top-[20svh]" />

      {/* the kadai, its seed heap and the makhana that pop out of it, all in the kadai's box */}
      <div data-kadai data-anim className="absolute inset-x-0 top-[36svh] mx-auto w-[94vw] md:top-[27svh] md:w-[min(64vw,980px)]" style={{ aspectRatio: `${KADAI.w} / ${KADAI.h}` }}>
        <div data-shake data-anim className="absolute inset-0">
          <div aria-hidden className="absolute inset-x-[14%] bottom-[-4%] h-[12%] rounded-[50%] bg-cocoa-900/30 blur-xl" />
          <div aria-hidden data-glow data-anim className="absolute left-[20%] top-[-10%] h-[80%] w-[60%] rounded-full opacity-0" style={{ background: 'radial-gradient(circle, rgba(255,214,150,0.85) 0%, rgba(255,190,110,0.35) 40%, transparent 70%)' }} />
          <Cutout src={kadai} load={load} width={KADAI.w} height={KADAI.h} className="absolute inset-0 h-full w-full" />
          {!reduced && <SeedHeap shape={KADAI_HEAP} load={load} />}
          {!reduced &&
            pops.map((p, i) => {
              const m = MAKHANA[p.img - 1]
              return (
                <img
                  key={i}
                  data-pop
                  data-anim
                  src={load ? MAKHANA_SRC[p.img - 1] : undefined}
                  alt=""
                  aria-hidden
                  width={m.w}
                  height={m.h}
                  decoding="async"
                  className={`absolute max-w-none drop-shadow-[0_6px_6px_rgba(60,30,10,0.25)] ${p.hideOnPhone ? 'max-md:hidden' : ''}`}
                  style={{ left: `${p.u * 100}%`, top: `${p.v * 100}%`, width: `${POP_SIZE * 100}%`, translate: '-50% -50%' }}
                />
              )
            })}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-[19svh] px-6 text-center md:bottom-[8svh]">
        <div data-title data-reveal>
          <SceneText text={V2_COPY.roast.title} className="mx-auto max-w-4xl text-[clamp(1.9rem,4vw,3.6rem)] leading-[1.06] text-cocoa-900" />
        </div>
      </div>
    </section>
  )
}
