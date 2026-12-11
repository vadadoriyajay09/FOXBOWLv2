import { useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { MQ, sceneRanges, vhToPx, type SceneId } from './config'
import { V2_LENGTHS, V2_ORDER, V2_TONE, V2_TONE_SWITCH, type V2Scene } from './v2/config'
import { StoryContext } from './StoryContext'
import { V2Pond } from './scenes/V2Pond'
import { V2Sack } from './scenes/V2Sack'
import { V2Roast } from './scenes/V2Roast'
import { V2Load } from './scenes/V2Load'
import { V2Journey } from './scenes/V2Journey'
import { V2Pack } from './scenes/V2Pack'
import { V2Packet } from './scenes/V2Packet'
import { setActiveScene, setStoryOrder } from './sequence/registry'
import { useSequenceBreakpoint } from './sequence/useFrameSequence'
import { SkipStory } from './parts/SkipStory'
import { useUi } from '@/store/ui'

const SCENES: SceneId[] = [...V2_ORDER]
// before any scene registers its film (children's effects run first)
setStoryOrder(SCENES)

/**
 * Story v2, "Bihar to Surat": one stage, pinned once for the whole story. Each scene is a full-bleed
 * layer inside it with its own scrubbed master timeline over an overlapping slice of the pin, so
 * hand-offs are one continuous move. With reduced motion there is no pin: scenes stack as
 * normal sections in their composed state.
 */
export function BiharToSurat({ skipTargetId }: { skipTargetId: string }) {
  const stageRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion() ?? false
  const [storyOnScreen, setStoryOnScreen] = useState(true)
  const setStoryActive = useUi(s => s.setStoryActive)
  const setStoryTone = useUi(s => s.setStoryTone)
  useSequenceBreakpoint()
  const ctx = useMemo(() => ({ scenes: SCENES, story: V2_LENGTHS, reduced }), [reduced])

  useGSAP(
    () => {
      const stage = stageRef.current!
      const mm = gsap.matchMedia()
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, c => {
        const mode = c.conditions!.desktop ? 'desktop' : 'mobile'
        const { ranges, totalVh } = sceneRanges(SCENES, mode, V2_LENGTHS)
        ScrollTrigger.create({
          trigger: stage,
          start: 'top top',
          end: () => `+=${vhToPx(totalVh)}`,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1,
          // header text colour follows the scene on screen, flipping halfway through each hand-off
          onUpdate: self => {
            const scrolledVh = ((self.scroll() - self.start) / window.innerHeight) * 100
            let current = SCENES[0]
            for (const id of SCENES) if (scrolledVh >= ranges[id].start + V2_LENGTHS.overlap[mode] / 2) current = id
            const sw = V2_TONE_SWITCH[current as V2Scene]
            const local = (scrolledVh - ranges[current].start) / ranges[current].length
            setStoryTone(sw && local >= sw.at ? sw.tone : V2_TONE[current as V2Scene])
            if (self.isActive || self.progress === 1) setActiveScene(current) // lazy film loading: this scene + the next
          },
        })
      })

      // Skip button: visible until the target section is 30% into view (and again on scrolling back).
      // (pass the element: a selector string would be scoped to the stage by useGSAP)
      const target = document.getElementById(skipTargetId)
      if (target)
        ScrollTrigger.create({
          trigger: target,
          start: 'top 70%',
          onEnter: () => setStoryOnScreen(false),
          onLeaveBack: () => setStoryOnScreen(true),
        })
    },
    { scope: stageRef, dependencies: [reduced, skipTargetId] },
  )

  // Reduced motion: the story is a stack of ordinary sections, so the header behaves as on any page
  // (solid once scrolled) instead of floating transparent over the photos.
  useEffect(() => {
    setStoryActive(storyOnScreen && !reduced)
  }, [storyOnScreen, reduced, setStoryActive])
  useEffect(
    () => () => {
      setStoryActive(false)
      setStoryTone('light')
    },
    [setStoryActive, setStoryTone],
  )

  // Re-measure once fonts and the story images are ready (they change text and layout sizes).
  useEffect(() => {
    let cancelled = false
    const imgs = [...(stageRef.current?.querySelectorAll<HTMLImageElement>('img:not([loading="lazy"])') ?? [])]
    Promise.all([document.fonts.ready, ...imgs.map(i => i.decode().catch(() => undefined))]).then(() => {
      if (!cancelled) ScrollTrigger.refresh()
    })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <StoryContext.Provider value={ctx}>
      {/* React owns this wrapper; GSAP inserts its pin-spacer between it and the stage. Without it,
          React tries to remove the stage from a parent it no longer has ("removeChild" error). */}
      <div>
        <section
          ref={stageRef}
          data-story-stage
          aria-label="Our story: from the ponds of Bihar to Surat"
          className={reduced ? 'relative' : 'relative h-[100svh] overflow-hidden bg-dawn-200'}
        >
          <V2Pond />
          <V2Sack />
          <V2Roast />
          <V2Load />
          <V2Journey />
          <V2Pack />
          <V2Packet />
        </section>
      </div>
      <SkipStory visible={storyOnScreen} targetId={skipTargetId} />
    </StoryContext.Provider>
  )
}
