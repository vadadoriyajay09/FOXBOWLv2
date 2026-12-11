/**
 * The story engine's shared settings: breakpoints, scrub smoothing and scene ranges. Each story keeps
 * its own scenes, lengths and copy (v2/config.ts: "Bihar to Surat").
 * Lengths are in vh of scroll. Scenes share ONE pinned stage and their scroll ranges overlap, so a
 * hand-off is one continuous move (no un-pinned gaps).
 */

/** A scene's id; each story lists its own. */
export type SceneId = string
export type StoryMode = 'desktop' | 'mobile'

export const MQ = {
  desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
} as const

/**
 * Scrub smoothing (seconds to catch up with the scroll). Lenis already smooths the wheel on desktop;
 * touch scrolling is native, so phones get a little more, which turns fast flicks into a glide.
 */
export const SCRUB: Record<StoryMode, number> = { desktop: 0.6, mobile: 0.8 }

export interface SceneRange {
  start: number
  length: number
}

/** Scroll lengths (vh) and hand-off overlap of a story; the stage passes its own via StoryContext. */
export interface StoryLengths {
  lengths: Record<StoryMode, Record<SceneId, number>>
  overlap: Record<StoryMode, number>
}

export function sceneRanges(scenes: SceneId[], mode: StoryMode, story: StoryLengths) {
  const ranges = {} as Record<SceneId, SceneRange>
  let cursor = 0
  scenes.forEach((id, i) => {
    const length = story.lengths[mode][id]
    ranges[id] = { start: cursor, length }
    cursor += length - (i < scenes.length - 1 ? story.overlap[mode] : 0)
  })
  return { ranges, totalVh: cursor }
}

export const vhToPx = (vh: number) => (window.innerHeight * vh) / 100

/** The packet hero's badges (story scene 7). Edit freely. */
export const PACKET_BADGES: string[] = ['14g Protein per 100g', 'Roasted, not fried', 'Gluten free', 'No palm oil']
