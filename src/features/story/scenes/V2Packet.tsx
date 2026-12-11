import { useRef } from 'react'
import { Link } from 'react-router'
import { gsap } from '@/lib/gsap'
import front from '@/assets/packets/packet-front.webp'
import back from '@/assets/packets/packet-back.webp'
import { PACKET_BADGES } from '../config'
import { LINE, PACKET, V2_COPY } from '../v2/config'
import { useSceneNear } from '../sequence/registry'
import { useStory } from '../StoryContext'
import { fromToAll, useSceneTimeline } from '../useSceneTimeline'
import { SceneText } from '../parts/SceneText'
import { packetImg } from '@/lib/responsive'

const PACK_SIZES = '(max-width: 767px) 32vh, 36vh'
const COPY = V2_COPY.packet
const LINE_RATIO = LINE.box.h / LINE.box.w

/**
 * Where scene 6 leaves its first packet (on the outfeed table, after the pan), in viewport units:
 * centre x and width in vw, its bottom as vw above the ground line (which is at `ground` svh from the
 * bottom of the screen).
 */
function linePacket(isMobile: boolean) {
  const line = LINE[isMobile ? 'mobile' : 'desktop']
  const left = line.left - line.pan
  return {
    cx: left + LINE.packets[0] * line.width,
    w: LINE.packetW * line.width,
    aboveGround: (1 - LINE.table) * LINE_RATIO * line.width,
    ground: isMobile ? 38 : 20,
  }
}

/** Badge spots around the packet (desktop | phone), as % of the packet box. */
const BADGE_SPOTS = [
  'right-[104%] top-[16%] max-md:right-[58%] max-md:top-[10%]',
  'left-[104%] top-[30%] max-md:left-[58%] max-md:top-[24%]',
  'right-[104%] top-[56%] max-md:right-[58%] max-md:top-[54%]',
  'left-[104%] top-[70%] max-md:left-[58%] max-md:top-[68%]',
]

/**
 * Story v2, scene 7: the packet hero (scene 7 of story v1, with a new opening). The first packet on
 * scene 6's outfeed table grows forward into the hero packet as the stage warms to cream and orange.
 * It turns to show its back (two faces turned to 90° and swapped, never a mirrored image), the badges
 * pop in, it turns back to the front, and the headline and Shop Now arrive. Then the pin releases.
 * Reduced motion (static DOM): packet front, badges, headline and button.
 */
export function V2Packet() {
  const ref = useRef<HTMLElement>(null)
  const { reduced } = useStory()
  // the static (reduced-motion) layout is a normal section, where loading="lazy" works on its own
  const load = useSceneNear('packet') || reduced

  useSceneTimeline('packet', ref, (tl, { scene, isMobile }) => {
    const q = gsap.utils.selector(scene)
    const pack = q('[data-pack]')[0]

    // the packet grows forward from scene 6's line while the stage warms (the cream covers scene 6)
    tl.fromTo(q('[data-bg]'), { opacity: 0 }, { opacity: 1, duration: 0.16, ease: 'power1.inOut' }, 0.02)
    tl.fromTo(q('[data-glow]'), { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power1.out' }, 0.1)
    const box = pack.parentElement!
    const src = linePacket(isMobile)
    const vw = () => window.innerWidth / 100
    const vh = () => window.innerHeight / 100
    // offsets from the hero box's own (untransformed) layout, with the scale about its centre
    const heroW = () => box.offsetWidth
    const heroH = () => box.offsetHeight
    const heroCx = () => box.offsetLeft // left: 50% with translate(-50%): offsetLeft (which ignores the translate) is its centre
    const heroCy = () => box.offsetTop + heroH() / 2
    const s0 = () => (src.w * vw()) / heroW()
    tl.fromTo(
      pack,
      {
        x: () => src.cx * vw() - heroCx(),
        y: () => window.innerHeight - src.ground * vh() - src.aboveGround * vw() - (heroH() * s0()) / 2 - heroCy(),
        scale: s0,
      },
      { x: 0, y: 0, scale: 1, duration: 0.3, ease: 'power3.inOut' },
      0.03,
    )

    // turn to the back, badges, turn to the front
    const flip = (from: string, to: string, at: number) => {
      tl.fromTo(q(`[data-face="${from}"]`), { rotationY: 0 }, { rotationY: 90, duration: 0.06, ease: 'power1.in', immediateRender: false }, at)
        .set(q(`[data-face="${from}"]`), { opacity: 0 }, at + 0.06)
        .set(q(`[data-face="${to}"]`), { opacity: 1 }, at + 0.06)
        .fromTo(q(`[data-face="${to}"]`), { rotationY: -90 }, { rotationY: 0, duration: 0.06, ease: 'power1.out', immediateRender: false }, at + 0.06)
    }
    gsap.set(q('[data-face="back"]'), { opacity: 0, rotationY: -90 })
    flip('front', 'back', 0.42)
    fromToAll(tl, q('[data-badge]'), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.05, stagger: 0.03, ease: 'back.out(2.2)' }, 0.56)
    flip('back', 'front', 0.72)

    // headline + CTA
    fromToAll(tl, q('[data-title] [data-word]'), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.06, stagger: 0.012, ease: 'power2.out' }, 0.62)
    tl.fromTo(q('[data-brand]'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.74)
    tl.fromTo(q('[data-cta]'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.8)
  })

  return (
    <section ref={ref} aria-label="Foxbowl roasted makhana" className={`overflow-hidden ${reduced ? 'relative min-h-[100svh] bg-cream-100 py-24' : 'pointer-events-none absolute inset-0'}`}>
      <div data-bg data-anim className="absolute inset-0 bg-cream-100" />
      <div
        data-glow
        data-anim
        aria-hidden
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 55% 50% at 50% 38%, rgba(229,122,31,0.38) 0%, rgba(229,122,31,0.12) 45%, rgba(229,122,31,0) 75%)' }}
      />

      {/* the packet */}
      <div className={`${reduced ? 'relative mx-auto' : 'absolute left-1/2 top-[11svh] -translate-x-1/2 md:top-[9svh]'} h-[44svh] md:h-[54svh]`} style={{ aspectRatio: '1538 / 2400', perspective: '1400px' }}>
        <div data-pack data-anim className="relative h-full w-full" style={{ transformStyle: 'preserve-3d' }}>
          <img data-face="front" data-anim {...(load ? packetImg(front, PACK_SIZES) : {})} alt="Foxbowl roasted makhana packet, front" width={PACKET.w} height={PACKET.h} decoding="async" className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_30px_40px_rgba(92,52,39,0.35)]" style={{ backfaceVisibility: 'hidden' }} />
          {/* the static (reduced-motion) layout shows only the front */}
          {!reduced && (<img data-face="back" data-anim {...(load ? packetImg(back, PACK_SIZES) : {})} alt="" aria-hidden width={PACKET.w} height={PACKET.h} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_30px_40px_rgba(92,52,39,0.35)]" style={{ backfaceVisibility: 'hidden' }} />)}
        </div>
        <ul aria-label="Why Foxbowl">
          {PACKET_BADGES.map((b, i) => (
            <li
              key={b}
              data-badge
              data-anim
              className={`absolute whitespace-nowrap rounded-full bg-cream-50 px-3 py-1.5 text-xs font-semibold text-cocoa-700 shadow-[0_10px_24px_-10px_rgba(92,52,39,0.45)] ring-1 ring-fox-300/60 md:px-4 md:py-2 md:text-sm ${BADGE_SPOTS[i % BADGE_SPOTS.length]}`}
            >
              <span aria-hidden className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-fox-500 align-middle" />
              {b}
            </li>
          ))}
        </ul>
      </div>

      {/* headline + CTA */}
      <div className={`${reduced ? 'relative mt-12' : 'absolute inset-x-0 bottom-[7svh] md:bottom-[6svh]'} px-6 text-center`}>
        <div data-title data-reveal>
          <SceneText text={COPY.title} className="mx-auto max-w-3xl text-[clamp(1.8rem,4vw,3.4rem)] leading-[1.06] text-cocoa-900" />
        </div>
        <p data-brand data-reveal className="mt-1 font-display text-[clamp(1.6rem,3.4vw,2.8rem)] italic text-fox-600">
          {COPY.brand}
        </p>
        <div data-cta data-reveal className="mt-5">
          <Link to="/shop" className="btn btn-primary pointer-events-auto">
            {COPY.cta}
          </Link>
        </div>
      </div>
    </section>
  )
}
