import { useRef } from 'react'
import { bootHeroShown } from '@/lib/boot'
import { gsap } from '@/lib/gsap'
import pondPoster from '@/assets/story/posters/pond-intro.webp'
import { V2_COPY, V2_FOCUS } from '../v2/config'
import { useStory } from '../StoryContext'
import { useSceneTimeline } from '../useSceneTimeline'
import { SceneText } from '../parts/SceneText'
import { Film, Still } from '../parts/Film'
import { TextScrim } from '../parts/Vignette'
import { FILM } from '../sequence/frames'
import { scrubFrames, useFrameSequence } from '../sequence/useFrameSequence'

/**
 * Story v2, scene 1: the ponds of Bihar (full-bleed film).
 * 1. pond-intro.mp4 (first 2 s): the camera glides over the misty pond. Its first frame is also the
 *    static boot hero in index.html, so the first paint and this scene match.
 * 2. harvest.mp4 cross-fades in: hands rise out of the water holding the black seeds (played forward).
 * The headline is on screen from the first paint; the line about the harvest joins it with the hands.
 */
export function V2Pond() {
  const ref = useRef<HTMLElement>(null)
  const { reduced } = useStory()
  const pond = useFrameSequence(FILM.pondIntro, 'pond', { focus: V2_FOCUS.pond, enabled: !reduced, posterFrame: false })
  const harvest = useFrameSequence(FILM.harvest, 'pond', { focus: V2_FOCUS.harvest, enabled: !reduced })

  useSceneTimeline('pond', ref, (tl, { scene, outFrac }) => {
    const q = gsap.utils.selector(scene)

    // on load (time-based): without the static boot hero the headline rises in; then the scroll cue
    if (!bootHeroShown) gsap.from(q('[data-title] [data-word]'), { opacity: 0, y: 28, duration: 1.4, ease: 'power3.out', stagger: 0.07, delay: 0.25 })
    gsap.from(q('[data-cue]'), { opacity: 0, y: -8, duration: 1, delay: 1.4 })

    // 1. over the pond
    tl.to(q('[data-cue]'), { opacity: 0, y: 12, duration: 0.05 }, 0)
    scrubFrames(tl, pond, 0, 0.34)
    tl.to(q('[data-film="pond"]'), { scale: 1.08, duration: 0.36, ease: 'power1.in' }, 0)

    // 2. hands rise with the seeds
    tl.fromTo(q('[data-film="harvest"]'), { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'power1.inOut' }, 0.28)
    scrubFrames(tl, harvest, 0.32, 1 - outFrac - 0.32)
    tl.fromTo(q('[data-body]'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' }, 0.36)

    // copy leaves before the hand-off to the cream stage (scene 2)
    tl.to(q('[data-copy]'), { opacity: 0, y: -24, duration: 0.07, ease: 'power1.in' }, 1 - outFrac - 0.12)
    tl.to(q('[data-scrim]'), { opacity: 0, duration: 0.07 }, 1 - outFrac - 0.08)
  })

  return (
    <section ref={ref} aria-label="The ponds of Bihar, where farmers gather makhana seeds by hand" className={`is-live overflow-hidden ${reduced ? 'relative h-[100svh] bg-dawn-900' : 'absolute inset-0'}`}>
      {reduced ? (
        // the pond's bright dawn sky keeps the transparent header readable (the harvest photo is dark at the top)
        <Still src={pondPoster} alt="A misty lotus pond in Bihar at dawn" />
      ) : (
        <>
          <div data-film="pond" data-anim className="absolute inset-0">
            {/* first paint (same picture as index.html's boot hero) until the frames are ready */}
            <img src={pondPoster} alt="" aria-hidden width={1280} height={720} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <canvas ref={pond.canvasRef} aria-hidden data-state="empty" className="absolute inset-0 h-full w-full transition-opacity duration-300 data-[state=empty]:opacity-0" />
          </div>
          <Film canvasRef={harvest.canvasRef} layer="harvest" />
        </>
      )}

      <div data-scrim className="pointer-events-none absolute inset-0">
        <TextScrim />
      </div>
      <div data-copy className="absolute inset-x-0 bottom-[15svh] px-6 text-center md:bottom-[13svh]">
        <div data-title data-reveal>
          <SceneText as="h1" text={V2_COPY.pond.title} className="mx-auto max-w-5xl text-[clamp(2.3rem,5.2vw,5rem)] leading-[1.03] text-cream-50" />
        </div>
        <p data-body data-reveal className="mx-auto mt-4 max-w-md text-base text-cream-100/90 md:text-lg">
          {V2_COPY.pond.body}
        </p>
      </div>

      {!reduced && (
        <div data-cue className="absolute inset-x-0 bottom-7 flex flex-col items-center gap-3 text-cream-50" aria-hidden>
          <span className="eyebrow">Scroll</span>
          <span className="block h-10 w-px overflow-hidden bg-cream-50/25">
            <span className="story-loop block h-full w-full bg-cream-50" style={{ animationName: 'cue-line', animationDuration: '2.4s', animationTimingFunction: 'cubic-bezier(0.65,0,0.35,1)', animationIterationCount: 'infinite' }} />
          </span>
        </div>
      )}
    </section>
  )
}
