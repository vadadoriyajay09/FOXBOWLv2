import { useRef } from 'react'
import { gsap } from '@/lib/gsap'
import sack from '@/assets/cutouts/sack.webp'
import seed from '@/assets/cutouts/black-seed.webp'
import { SACK, SACK_DROPS, SACK_DROPS_MOBILE, SACK_HEAP, V2_COPY } from '../v2/config'
import { useSceneNear } from '../sequence/registry'
import { useStory } from '../StoryContext'
import { fromToAll, useSceneTimeline } from '../useSceneTimeline'
import { BigWord } from '../parts/BigWord'
import { Cutout } from '../parts/Cutout'
import { SeedHeap } from '../parts/SeedHeap'
import { SceneText } from '../parts/SceneText'

const SEED = { w: 515, h: 484 }

/**
 * Story v2, scene 2: the seeds are collected. The pond film gives way to the cream stage; the jute
 * sack rises in (its white makhana covered by a heap of black seeds) and seeds drop into it one
 * after another, each landing with a soft bounce and staying on the heap. "BIHAR" drifts behind.
 */
export function V2Sack() {
  const ref = useRef<HTMLElement>(null)
  const { reduced } = useStory()
  const load = useSceneNear('sack') || reduced

  useSceneTimeline('sack', ref, (tl, { scene, isMobile, inFrac }) => {
    const q = gsap.utils.selector(scene)
    // the cream stage takes over from the pond film
    tl.fromTo(q('[data-bg]'), { opacity: 0 }, { opacity: 1, duration: inFrac * 0.9, ease: 'power1.inOut' }, 0)
    tl.fromTo(q('[data-bigword]'), { xPercent: 10 }, { xPercent: -10, duration: 1, ease: 'none' }, 0)
    // the big word belongs to the cream stage: it must not show over the harvest film
    tl.fromTo(q('[data-bigword]'), { opacity: 0 }, { opacity: 1, duration: inFrac * 0.5, ease: 'power1.in' }, inFrac * 0.5)
    // starts at 0.01, not 0: the browser then paints the sack during the cream fade, not on its first visible frame
    tl.fromTo(q('[data-sack]'), { yPercent: 55, opacity: 0.01 }, { yPercent: 0, opacity: 1, duration: 0.22, ease: 'power2.out' }, inFrac * 0.5)
    tl.fromTo(q('[data-eyebrow]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.22)
    fromToAll(tl, q('[data-title] [data-word]'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.07, stagger: 0.012, ease: 'power2.out' }, 0.25)

    // seeds drop in one after another and stay on the heap
    const count = isMobile ? SACK_DROPS_MOBILE : SACK_DROPS.length
    const start = 0.3
    const span = 0.5
    const fall = 0.11
    // the heap fills up a little with every seed that lands (scaled from the rim, so it stays in the sack)
    const heap = q('[data-heap]')
    gsap.set(heap, { transformOrigin: '50% 26%' })
    tl.fromTo(heap, { scale: 0.9 }, { scale: 0.9, duration: 0.001 }, 0)
    q('[data-drop]')
      .slice(0, count)
      .forEach((el, i) => {
        const d = SACK_DROPS[i]
        const at = start + (i / Math.max(1, count - 1)) * span
        gsap.set(el, { opacity: 0 })
        tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.005, immediateRender: false }, at)
        tl.fromTo(el, { y: () => -window.innerHeight * 0.9, rotation: 0 }, { y: 0, rotation: d.rot, duration: fall, ease: 'power2.in', immediateRender: false }, at)
        // soft bounce on the heap
        tl.to(el, { yPercent: -55, duration: 0.022, ease: 'power1.out' }, at + fall)
        tl.to(el, { yPercent: 0, duration: 0.022, ease: 'power1.in' }, at + fall + 0.022)
        tl.to(heap, { scale: 0.9 + (0.1 * (i + 1)) / count, duration: 0.03, ease: 'power2.out' }, at + fall)
      })
  })

  const drops = SACK_DROPS.map(d => ({ ...d, v: SACK_HEAP.top(d.u) - 0.01 }))

  return (
    <section ref={ref} aria-label="The seeds are collected into a jute sack" className={`overflow-hidden ${reduced ? 'relative h-[100svh] bg-cream-100' : 'pointer-events-none absolute inset-0'}`}>
      {!reduced && <div data-bg data-anim className="absolute inset-0 bg-cream-100 opacity-0" />}
      <BigWord text={V2_COPY.sack.bigWord} className="top-[30svh] md:top-[26svh]" />

      {/* the sack, its seed heap and the seeds that land on it, all in the sack's box */}
      <div data-sack data-anim className="absolute bottom-[22svh] left-1/2 h-[42svh] -translate-x-1/2 md:bottom-[17svh] md:h-[56svh]" style={{ aspectRatio: `${SACK.w} / ${SACK.h}` }}>
        <div aria-hidden className="absolute inset-x-[4%] bottom-[-3%] h-[10%] rounded-[50%] bg-cocoa-900/25 blur-xl" />
        <Cutout src={sack} load={load} width={SACK.w} height={SACK.h} className="absolute inset-0 h-full w-full" />
        <SeedHeap shape={SACK_HEAP} load={load} />
        {drops.map((d, i) => (
          <img
            key={i}
            data-drop
            data-anim
            src={load ? seed : undefined}
            alt=""
            aria-hidden
            width={SEED.w}
            height={SEED.h}
            decoding="async"
            className={`absolute max-w-none drop-shadow-[0_4px_5px_rgba(0,0,0,0.35)] ${i >= SACK_DROPS_MOBILE ? 'max-md:hidden' : ''}`}
            style={{ left: `${d.u * 100}%`, top: `${d.v * 100}%`, width: `${SACK_HEAP.size * 100}%`, translate: '-50% -50%' }}
          />
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-[7svh] px-6 text-center md:bottom-[5svh]">
        <p data-eyebrow data-reveal className="eyebrow text-fox-600">
          {V2_COPY.sack.eyebrow}
        </p>
        <div data-title data-reveal>
          <SceneText text={V2_COPY.sack.title} className="mx-auto mt-2 max-w-3xl text-[clamp(1.7rem,3.4vw,2.9rem)] leading-[1.08] text-cocoa-900" />
        </div>
      </div>
    </section>
  )
}
