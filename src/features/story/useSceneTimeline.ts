import type { RefObject } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '@/lib/gsap'
import { MQ, SCRUB, sceneRanges, vhToPx, type SceneId } from './config'
import { useStory } from './StoryContext'

export interface SceneBuildContext {
  isMobile: boolean
  scene: HTMLElement
  /** fraction of this scene shared with the previous one (the cross-fade in), 0 for the first scene */
  inFrac: number
  /** fraction shared with the next scene (hold the last frame here), 0 for the last scene */
  outFrac: number
}

/**
 * One master timeline per scene, scrubbed over that scene's slice of the shared pinned stage.
 * Timeline positions are written as fractions of the scene (0 → 1): the timeline is padded to
 * a duration of exactly 1, so `tl.to(x, {...}, 0.4)` means "40% into this scene's scroll".
 *
 * The DOM's default (un-animated) state must be the scene's composed "hero moment". That is what
 * reduced-motion users see, and `build` sets the starting states with gsap (reverted on cleanup).
 */
export function useSceneTimeline(
  id: SceneId,
  scope: RefObject<HTMLElement | null>,
  /** may return a cleanup (e.g. to remove a ticker); it runs when the timeline is torn down */
  build: (tl: gsap.core.Timeline, ctx: SceneBuildContext) => void | (() => void),
  reducedBuild: (scene: HTMLElement) => void = defaultReducedFade,
) {
  const { scenes, story } = useStory()

  useGSAP(
    () => {
      const scene = scope.current
      // Found via the DOM, not a ref: React attaches refs children-first, so a parent stage ref
      // is still null while this (child) layout effect runs. The DOM is already in place, though.
      const stage = scene?.closest<HTMLElement>('[data-story-stage]')
      if (!scene || !stage) return
      const mm = gsap.matchMedia()
      mm.add(MQ, ctx => {
        const { desktop, mobile } = ctx.conditions as Record<keyof typeof MQ, boolean>
        if (!desktop && !mobile) {
          reducedBuild(scene)
          return
        }
        const mode = desktop ? 'desktop' : 'mobile'
        const range = sceneRanges(scenes, mode, story).ranges[id]
        const tl = gsap.timeline({
          defaults: { ease: 'none', duration: 0.1 },
          scrollTrigger: {
            // Absolute scroll positions measured from the top of the stage's pin spacer. Element-based
            // positions ("top+=X top") on the pinned stage get pushed past its own pin spacing.
            start: () => stageTop(stage) + vhToPx(range.start),
            end: () => stageTop(stage) + vhToPx(range.start + range.length),
            scrub: SCRUB[mode],
            invalidateOnRefresh: true,
            // pause this scene's CSS loops (mist drift, etc.) while it is off stage
            onToggle: self => scene.classList.toggle('is-live', self.isActive),
          },
        })
        const i = scenes.indexOf(id)
        const ov = story.overlap[mode] / range.length
        const cleanup = build(tl, { isMobile: mobile, scene, inFrac: i > 0 ? ov : 0, outFrac: i < scenes.length - 1 ? ov : 0 })
        tl.set({}, {}, 1) // pad to exactly 1
        return cleanup ?? undefined
      })
    },
    { scope, dependencies: [scenes.join()] },
  )
}

function stageTop(stage: HTMLElement) {
  const box = stage.closest('.pin-spacer') ?? stage
  return box.getBoundingClientRect().top + window.scrollY
}

/** Reduced motion: no pin, no scrub. Text fades in once (0.6s) as the section enters. */
function defaultReducedFade(scene: HTMLElement) {
  gsap.from(scene.querySelectorAll('[data-reveal]'), {
    opacity: 0,
    duration: 0.6,
    ease: 'power1.out',
    scrollTrigger: { trigger: scene, start: 'top 75%', toggleActions: 'play none none none' },
  })
}

/**
 * `tl.fromTo` with a stagger only renders the FIRST target's start state up front; the others stay
 * in their DOM state until the playhead reaches them. This sets every target's start state first.
 */
export function fromToAll(
  tl: gsap.core.Timeline,
  targets: gsap.TweenTarget,
  from: gsap.TweenVars,
  to: gsap.TweenVars,
  position: gsap.Position,
) {
  gsap.set(targets, from)
  return tl.fromTo(targets, from, { ...to, immediateRender: false }, position)
}
