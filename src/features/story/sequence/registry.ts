import { useSyncExternalStore } from 'react'
import type { SceneId } from '../config'
import type { FramePlayer } from './FramePlayer'
import type { FrameSet } from './frames'

/**
 * Lazy loading for the film: only the scene on screen and the next one with film are fetched and
 * decoded (current first, then next), so by the time a scene's scroll range starts its frames are
 * ready. Until they are, FramePlayer shows a poster instead of jumping between loaded frames. The
 * film just behind stays in memory so scrolling back is instant; anything further away is released
 * (the browser's HTTP cache still has it).
 *
 * Nothing loads until the page has finished loading and gone idle, or the visitor first scrolls
 * or presses a key, so the frames never compete with the hero (LCP) for bandwidth.
 */
interface Entry {
  scene: SceneId
  frames: FrameSet
  player: FramePlayer
}

const entries = new Set<Entry>()
/** scene order of the story on the page: the stage sets it (setStoryOrder) before any scene mounts */
let order: SceneId[] = []
let active: SceneId = ''
let pending: SceneId = active
let run = 0
let settle: ReturnType<typeof setTimeout> | undefined
const mobileQuery = () => window.matchMedia('(max-width: 767px)').matches

/* ---------------------------------------------------------------- start gate */
let started = false
const INTENT = ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown'] as const

function begin() {
  if (started) return
  started = true
  INTENT.forEach(e => window.removeEventListener(e, begin))
  emit()
  schedule()
}

if (typeof window !== 'undefined') {
  INTENT.forEach(e => window.addEventListener(e, begin, { passive: true, once: true }))
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(() => setTimeout(begin, 600), { timeout: 3000 }) : setTimeout(begin, 1500))
  if (document.readyState === 'complete') idle()
  else window.addEventListener('load', idle, { once: true })
}

/* ------------------------------------------------- "is this scene close yet?" */
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
/** -1 until the start gate opens, then the index of the scene on screen. */
const snapshot = () => (started ? Math.max(0, order.indexOf(active)) : -1)

/**
 * True once the scene is the current one or the next (and stays true). Story scenes use it to
 * hold back their poster photos and other heavy images: every scene sits on the same pinned stage,
 * so the browser's own loading="lazy" would treat them all as on screen.
 */
export function useSceneNear(scene: SceneId) {
  const index = useSyncExternalStore(subscribe, snapshot, () => -1)
  const target = order.indexOf(scene)
  return index >= 0 && index >= target - 1
}

/** The stage on the page sets its scene order (before its scenes register their films). */
export function setStoryOrder(scenes: SceneId[]) {
  if (scenes.join() === order.join()) return
  order = scenes
  active = pending = scenes[0]
  emit()
  schedule()
}

export function registerSequence(entry: Entry) {
  entries.add(entry)
  schedule()
  return () => {
    entries.delete(entry)
    entry.player.unload()
  }
}

/**
 * Debounced: a fast scrub or the Skip button passes through scenes without loading each of them;
 * frames load once the scroll rests in a scene for a moment.
 */
export function setActiveScene(scene: SceneId) {
  if (scene === pending) return
  pending = scene
  clearTimeout(settle)
  settle = setTimeout(() => {
    if (pending === active) return
    active = pending
    emit()
    schedule()
  }, 100)
}

/** Re-pick frame sets after a breakpoint change. */
export function refreshSequences() {
  entries.forEach(e => e.player.unload())
  schedule()
}

function schedule() {
  const token = ++run
  queueMicrotask(() => apply(token))
}

async function apply(token: number) {
  if (!started) return
  const i = Math.max(0, order.indexOf(active))
  // this scene and the next one that has film (the seeds transition has none, so from the harvest
  // the sun's frames start loading straight away)
  const hasFilm = (id: SceneId) => [...entries].some(e => e.scene === id)
  const next = order.slice(i + 1).find(hasFilm)
  const want = [order[i], next].filter((id): id is SceneId => !!id)
  const prev = order.slice(0, i).reverse().find(hasFilm)
  const keep = new Set([prev, ...want])
  const mobile = mobileQuery()

  entries.forEach(e => {
    if (!keep.has(e.scene)) e.player.unload()
  })
  // current scene's sequences first (in mount order), then the next scene's
  for (const scene of want) {
    for (const e of entries) {
      if (e.scene !== scene) continue
      if (token !== run) return
      e.player.load(mobile ? e.frames.mobile : e.frames.desktop)
      await e.player.ready()
    }
  }
}
