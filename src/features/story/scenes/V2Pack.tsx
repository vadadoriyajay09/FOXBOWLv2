import { useRef } from 'react'
import { gsap } from '@/lib/gsap'
import sack from '@/assets/cutouts/sack.webp'
import logo from '@/assets/brand/logo.webp'
import packetFront from '@/assets/packets/packet-front.webp'
import makhana1 from '@/assets/cutouts/makhana-1.webp'
import makhana2 from '@/assets/cutouts/makhana-2.webp'
import makhana3 from '@/assets/cutouts/makhana-3.webp'
import makhana4 from '@/assets/cutouts/makhana-4.webp'
import { packetThumb } from '@/lib/responsive'
import { LINE, LINE_MAKHANA, LOAD_SACK_W, LOAD_SACKS, MAKHANA, PACKET, PACKETS_MOBILE, SACK, TRUCK, TRUCK_BED, V2_COPY } from '../v2/config'
import { useSceneNear } from '../sequence/registry'
import { useStory } from '../StoryContext'
import { fromToAll, useSceneTimeline } from '../useSceneTimeline'
import { BigWord } from '../parts/BigWord'
import { Cutout } from '../parts/Cutout'
import { IndiaMap } from '../parts/IndiaMap'
import { LoadedTruck, TRUCK_BOX, TRUCK_LEFT_VW, TRUCK_W_VW } from '../parts/LoadedTruck'
import { Road } from '../parts/Road'
import { SceneText } from '../parts/SceneText'
import { wheelTurn } from '../parts/TruckWheels'

const COPY = V2_COPY.pack
const MAKHANA_SRC = [makhana1, makhana2, makhana3, makhana4]
/** the sack's height in truck heights, and the truck's height / width */
const SACK_H = (LOAD_SACK_W * (SACK.h / SACK.w) * TRUCK.w) / TRUCK.h
const TRUCK_RATIO = TRUCK.h / TRUCK.w
const LINE_RATIO = LINE.box.h / LINE.box.w
/** the sack is tipped from its neck (20% down from its top), this far above the hopper (truck heights) */
const PIVOT = 0.2
const POUR_GAP = 0.3

/**
 * Story v2, scene 6: Surat. It starts on scene 5's last frame (same truck, same road, same wheel
 * angle); the road slows to a stop with the wheels still rolling it, then the view pans right to the
 * packing line. The crane lifts the front sack off the truck, tips it over the hopper, and the makhana
 * pour in, ride the belt into the packing station, and Foxbowl packets pop out one by one.
 */
export function V2Pack() {
  const ref = useRef<HTMLElement>(null)
  const { reduced } = useStory()
  const load = useSceneNear('pack') || reduced

  useSceneTimeline('pack', ref, (tl, { scene, isMobile, inFrac }) => {
    const q = gsap.utils.selector(scene)
    const mode = isMobile ? 'mobile' : 'desktop'
    const truckW = TRUCK_W_VW[mode]
    const line = LINE[mode]
    const toCentre = ((100 - truckW) / 2 - TRUCK_LEFT_VW[mode]) / truckW
    const wheels = q('[data-wheel]')

    // scene 5's last frame, exactly: truck centred, road where it stopped (its dashes repeat every 8vw:
    // 600vw = 75 repeats, so 0 is the same picture; the posts repeat every 22vw: 200vw leaves 2vw),
    // wheels at the angle scene 5 left them
    const endAngle = wheelTurn(toCentre) + wheelTurn(600 / truckW)
    gsap.set(q('[data-truck], [data-pour-box]'), { xPercent: toCentre * 100 })
    gsap.set(q('[data-truck-sack="0"]'), { opacity: 0 }) // the pouring sack takes its place
    tl.fromTo(q('[data-stage]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001 }, inFrac)

    // 1. the truck slows to a stop: the road's last 40vw, and the wheels roll exactly that far
    let t = inFrac
    const stop = 0.13
    tl.fromTo(q('[data-road-dashes]'), { xPercent: 0 }, { xPercent: -5, duration: stop, ease: 'power2.out' }, t)
    tl.fromTo(q('[data-road-posts]'), { xPercent: -0.5 }, { xPercent: -0.5 - 40 / 3 / 4, duration: stop, ease: 'power2.out' }, t)
    tl.fromTo(wheels, { rotation: endAngle }, { rotation: endAngle + wheelTurn(40 / truckW), duration: stop, ease: 'power2.out' }, t)
    const body = q('[data-truck-load]')
    tl.to(body, { rotation: 0.5, duration: 0.02, ease: 'power1.out', transformOrigin: '80% 95%' }, t + stop - 0.025)
    tl.to(body, { rotation: 0, duration: 0.035, ease: 'back.out(3)' }, t + stop - 0.005)
    // the journey's counter, map and big word (copies of scene 5's) leave as the truck stops
    tl.to(q('[data-hud]'), { opacity: 0, y: -12, duration: 0.06, ease: 'power1.in' }, t + 0.02)
    tl.to(q('[data-old-word]'), { opacity: 0, duration: 0.08 }, t + 0.04)

    // 2. the view pans right to the packing line
    t += stop
    const pan = 0.12
    tl.fromTo(q('[data-world]'), { x: 0 }, { x: () => -(window.innerWidth * line.pan) / 100, duration: pan, ease: 'power2.inOut' }, t)
    tl.fromTo(q('[data-new-word] [data-bigword]'), { opacity: 0, xPercent: 10 }, { opacity: 1, xPercent: -6, duration: 1 - t, ease: 'none' }, t)
    tl.fromTo(q('[data-eyebrow]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.05, ease: 'power2.out' }, t + 0.06)
    fromToAll(tl, q('[data-title] [data-word]'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.05, stagger: 0.012, ease: 'power2.out' }, t + 0.08)

    // 3. the crane lifts the front sack over the cab and tips it over the hopper
    t += pan
    const s0 = LOAD_SACKS[0]
    const lineH = line.width * LINE_RATIO // vw
    const truckH = truckW * TRUCK_RATIO // vw
    // the hopper's mouth, in the truck's own units (both boxes stand on the same ground line)
    const hopperU = (line.left + LINE.hopper.u * line.width - (TRUCK_LEFT_VW[mode] + toCentre * truckW)) / truckW
    const hopperV = TRUCK_BED.ground - ((1 - LINE.hopper.top) * lineH) / truckH
    const pivotV = hopperV - POUR_GAP
    const homeCentre = TRUCK_BED.floor - SACK_H / 2
    const pourCentre = pivotV + (0.5 - PIVOT) * SACK_H
    const sackEl = q('[data-pour]')[0]
    const sackImg = q('[data-pour-img]')[0]
    const rig = q('[data-pour-rig]')[0]
    const lift = ((-0.04 - SACK_H / 2 - homeCentre) / SACK_H) * 100
    tl.fromTo(rig, { yPercent: -260, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.03, ease: 'power2.out' }, t)
    tl.fromTo(sackEl, { yPercent: 0 }, { yPercent: lift, duration: 0.045, ease: 'power2.inOut' }, t + 0.03)
    tl.fromTo(sackEl, { xPercent: 0 }, { xPercent: ((hopperU - s0.bed) / LOAD_SACK_W) * 100, duration: 0.06, ease: 'power2.inOut' }, t + 0.065)
    tl.to(sackEl, { yPercent: ((pourCentre - homeCentre) / SACK_H) * 100, duration: 0.035, ease: 'power2.out' }, t + 0.11)
    t += 0.15
    tl.fromTo(sackImg, { rotation: 0 }, { rotation: 125, duration: 0.04, ease: 'power2.inOut', transformOrigin: `50% ${PIVOT * 100}%` }, t)

    // 4. the makhana pour into the hopper, then ride the belt into the station
    const count = LINE_MAKHANA[mode]
    const mkH = LINE.makhanaW / LINE_RATIO // makhana height in line heights (they are about square)
    // the pour point (the tipped sack's neck), in line heights above the belt
    const pourV = LINE.hopper.top - ((POUR_GAP * truckH) / lineH)
    const fallY = ((pourV - (LINE.belt.top - mkH)) / mkH) * 100
    const travelX = ((LINE.belt.to - LINE.belt.from) / LINE.makhanaW) * 100
    const ride = 0.2
    const pourStart = t + 0.03
    const pourSpan = 0.13
    q('[data-mk]')
      .slice(0, count)
      .forEach((el, i) => {
        const at = pourStart + (i / Math.max(1, count - 1)) * pourSpan
        gsap.set(el, { opacity: 0 })
        tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.004, immediateRender: false }, at)
        tl.fromTo(el, { yPercent: fallY, rotation: 0 }, { yPercent: 0, rotation: (i % 2 ? -1 : 1) * 160, duration: 0.03, ease: 'power2.in', immediateRender: false }, at)
        tl.fromTo(el, { xPercent: 0 }, { xPercent: travelX, duration: ride, ease: 'none', immediateRender: false }, at + 0.03)
      })
    // the belt and its rollers run while there is makhana on it, at the makhana's speed
    const beltEnd = pourStart + pourSpan + 0.03 + ride
    const beltLen = (LINE.belt.to - LINE.belt.from) * LINE.box.w // viewBox units per ride
    const runs = (beltEnd - pourStart) / ride
    tl.fromTo(q('[data-belt-line]'), { strokeDashoffset: 0 }, { strokeDashoffset: -beltLen * runs, duration: beltEnd - pourStart, ease: 'none' }, pourStart)
    // GSAP sets an SVG element's origin itself (a CSS transform-origin on it throws the roller off its axle)
    tl.fromTo(q('[data-roller]'), { rotation: 0 }, { rotation: ((beltLen * runs) / 12) * (180 / Math.PI), duration: beltEnd - pourStart, ease: 'none', transformOrigin: '50% 50%' }, pourStart)
    // the empty sack goes back up
    tl.to(sackImg, { rotation: 0, duration: 0.04, ease: 'power2.inOut' }, pourStart + pourSpan + 0.02)
    tl.to([sackEl], { yPercent: '-=260', opacity: 0, duration: 0.06, ease: 'power2.in' }, pourStart + pourSpan + 0.05)

    // 5. packets pop out of the station one by one
    const packets = q('[data-packet]').slice(0, isMobile ? PACKETS_MOBILE : LINE.packets.length)
    packets.forEach((el, i) => {
      const at = pourStart + 0.03 + ride - 0.01 + i * 0.05
      const from = ((0.8 - LINE.packets[i]) / LINE.packetW) * 100
      gsap.set(el, { opacity: 0 })
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.004, immediateRender: false }, at)
      tl.fromTo(el, { xPercent: from, scale: 0.7 }, { xPercent: 0, scale: 1, duration: 0.05, ease: 'power2.out', immediateRender: false }, at)
      tl.fromTo(el, { yPercent: 0 }, { yPercent: -45, duration: 0.025, ease: 'power2.out', immediateRender: false }, at)
      tl.to(el, { yPercent: 0, duration: 0.025, ease: 'bounce.out' }, at + 0.025)
    })
  })

  const packetH = (LINE.packetW * (PACKET.h / PACKET.w)) / LINE_RATIO
  const mkH = LINE.makhanaW / LINE_RATIO

  return (
    <section ref={ref} aria-label="In Surat the makhana is poured onto a conveyor and packed into Foxbowl packets" className={`overflow-hidden ${reduced ? 'relative h-[100svh] bg-cream-100' : 'pointer-events-none absolute inset-0'}`}>
      <div data-stage data-anim className={`absolute inset-0 bg-cream-100 ${reduced ? '' : 'invisible opacity-0'}`}>
        {/* scene 5's big word where it stopped drifting (-22% on desktop, still on phones), fading out */}
        {!reduced && (
          <div data-old-word data-anim className="absolute inset-0 md:[&_[data-bigword]]:-translate-x-[22%]">
            <BigWord text={V2_COPY.journey.bigWord} className="top-[21svh] md:top-[22svh]" />
          </div>
        )}
        <div data-new-word className="absolute inset-0">
          <BigWord text={COPY.bigWord} className="top-[21svh] md:top-[22svh]" />
        </div>

        {/* the world: road, truck and packing line; the view pans by moving it left */}
        <div data-world data-anim className={`absolute inset-0 ${reduced ? '-translate-x-[96vw] md:-translate-x-[45vw]' : ''}`}>
          <Road className="-right-[100vw] bottom-[30svh] h-[8svh] md:bottom-[11svh] md:h-[9svh]" />

          {/* the pouring sack, in the truck's coordinates, behind the truck like the others */}
          {!reduced && (
            <div data-pour-box className={TRUCK_BOX} style={{ aspectRatio: `${TRUCK.w} / ${TRUCK.h}`, translate: `0 ${(1 - TRUCK_BED.ground) * 100}%` }}>
              <div data-pour data-anim className="absolute" style={{ left: `${(LOAD_SACKS[0].bed - LOAD_SACK_W / 2) * 100}%`, width: `${LOAD_SACK_W * 100}%`, top: `${(TRUCK_BED.floor - SACK_H) * 100}%`, height: `${SACK_H * 100}%` }}>
                <div data-pour-img data-anim className="absolute inset-0">
                  <Cutout src={sack} load={load} width={SACK.w} height={SACK.h} className="absolute inset-0 h-full w-full" />
                </div>
                <div data-pour-rig data-anim aria-hidden className="absolute inset-x-0 bottom-[78%] h-full opacity-0">
                  <div className="absolute bottom-[12%] left-1/2 -ml-px h-[1000%] w-[2px] bg-cocoa-900/70" />
                  <div className="absolute bottom-[8%] left-1/2 -ml-[4.5%] h-[6%] w-[9%] rounded-sm bg-cocoa-900" />
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[10%] w-full overflow-visible">
                    <path d="M50 0 L18 100 M50 0 L82 100" stroke="#33201a" strokeWidth="2.2" vectorEffect="non-scaling-stroke" fill="none" />
                  </svg>
                </div>
              </div>
            </div>
          )}
          <LoadedTruck load={load} className={reduced ? '!left-[4vw] md:!left-[21vw]' : ''} />

          {/* the packing line */}
          <div className="absolute bottom-[38svh] left-[104vw] w-[88vw] md:bottom-[20svh] md:left-[81vw] md:w-[60vw]" style={{ aspectRatio: `${LINE.box.w} / ${LINE.box.h}` }}>
            <svg aria-hidden viewBox={`0 0 ${LINE.box.w} ${LINE.box.h}`} className="absolute inset-0 h-full w-full overflow-visible">
              {/* legs, belt, rollers */}
              {[110, 390, 620].map(x => (
                <rect key={x} x={x} y={172} width={9} height={188} fill="rgba(51,32,26,0.35)" />
              ))}
              <rect x={60} y={150} width={680} height={24} rx={12} fill="#3b2a22" />
              <line data-belt-line x1={74} y1={152} x2={726} y2={152} stroke="#8a6f5f" strokeWidth={2.5} strokeDasharray="14 12" />
              {[72, 728].map(x => (
                <g key={x} data-roller data-anim>
                  <circle cx={x} cy={162} r={12} fill="#5c4a40" />
                  <path d={`M${x - 9} 162 H${x + 9} M${x} 153 V171`} stroke="#a08676" strokeWidth={2} />
                </g>
              ))}
              {/* outfeed table */}
              <rect x={858} y={250} width={142} height={8} fill="#5c3427" />
              <rect x={985} y={258} width={7} height={102} fill="rgba(51,32,26,0.35)" />
            </svg>

            {/* makhana: each waits at the hopper's outlet on the belt and is animated from there */}
            {!reduced &&
              Array.from({ length: LINE_MAKHANA.desktop }, (_, i) => {
                const img = i % 4
                return (
                  <img
                    key={i}
                    data-mk
                    data-anim
                    src={load ? MAKHANA_SRC[img] : undefined}
                    alt=""
                    aria-hidden
                    width={MAKHANA[img].w}
                    height={MAKHANA[img].h}
                    decoding="async"
                    className={`absolute max-w-none ${i >= LINE_MAKHANA.mobile ? 'max-md:hidden' : ''}`}
                    style={{ left: `${(LINE.belt.from - LINE.makhanaW / 2) * 100}%`, top: `${(LINE.belt.top - mkH) * 100}%`, width: `${LINE.makhanaW * 100}%` }}
                  />
                )
              })}

            {/* packets, standing on the outfeed table */}
            {LINE.packets.map((u, i) => (
              <img
                key={i}
                data-packet
                data-anim
                src={load ? packetThumb(packetFront) : undefined}
                alt={i === 0 ? 'Foxbowl makhana packets coming off the packing line' : ''}
                aria-hidden={i === 0 ? undefined : true}
                width={PACKET.w}
                height={PACKET.h}
                decoding="async"
                className={`absolute max-w-none drop-shadow-[0_4px_4px_rgba(51,32,26,0.25)] ${i >= PACKETS_MOBILE ? 'max-md:hidden' : ''}`}
                style={{ left: `${(u - LINE.packetW / 2) * 100}%`, top: `${(LINE.table - packetH) * 100}%`, width: `${LINE.packetW * 100}%` }}
              />
            ))}

            {/* in front: the hopper and the packing station (the makhana and packets pass behind them) */}
            <svg aria-hidden viewBox={`0 0 ${LINE.box.w} ${LINE.box.h}`} className="absolute inset-0 h-full w-full overflow-visible">
              <path d="M20 20 H150 L112 142 H58 Z" fill="#f1e1c7" stroke="#5c3427" strokeWidth={3} strokeLinejoin="round" />
              <rect x={12} y={14} width={146} height={10} rx={3} fill="#5c3427" />
              <rect x={650} y={62} width={210} height={298} fill="#fdf9f2" stroke="#5c3427" strokeWidth={3} />
              <rect x={638} y={44} width={234} height={20} rx={4} fill="#e57a1f" />
              <rect x={846} y={196} width={14} height={58} fill="#33201a" />
              <image href={load ? logo : undefined} x={705} y={96} width={100} height={90} preserveAspectRatio="xMidYMid meet" />
              <text x={755} y={222} textAnchor="middle" className="fill-cocoa-700 text-[22px] font-semibold uppercase tracking-[0.2em]">
                {COPY.station}
              </text>
            </svg>
          </div>
        </div>

        {/* scene 5's counter and map, as it left them: they fade as the truck stops */}
        {!reduced && (
          <div data-hud data-anim className="absolute inset-0">
            <div className="absolute left-[6vw] top-[13svh] md:left-[8vw] md:top-[15svh]">
              <p className="eyebrow text-fox-600">{V2_COPY.journey.eyebrow}</p>
              <p className="mt-2 font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-none tracking-[-0.02em] text-cocoa-900 tabular-nums">
                1,900 <span className="text-[0.45em] tracking-normal">{V2_COPY.journey.unit}</span>
              </p>
              <p className="mt-2 max-w-[16rem] text-sm text-ink-soft md:text-base">{V2_COPY.journey.route}</p>
            </div>
            <div className="absolute bottom-[12svh] right-[5vw] w-[50vw] md:bottom-auto md:right-[6vw] md:top-[11svh] md:w-[min(20vw,280px)]">
              <IndiaMap className="h-auto w-full" />
            </div>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-[16svh] px-6 text-center md:bottom-[5svh]">
          <p data-eyebrow data-reveal className="eyebrow text-fox-600">
            {COPY.eyebrow}
          </p>
          <div data-title data-reveal>
            <SceneText text={COPY.title} className="mx-auto mt-2 max-w-3xl text-[clamp(1.7rem,3.4vw,2.9rem)] leading-[1.08] text-cocoa-900" />
          </div>
        </div>
      </div>
    </section>
  )
}
