import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { SceneId } from '../config'
import { FramePlayer } from './FramePlayer'
import type { FrameSet } from './frames'
import { refreshSequences, registerSequence } from './registry'

/**
 * A FramePlayer bound to a <canvas>, owned by a story scene. The registry decides when its frames
 * load (current + next scene only) and picks the 720px set on phones. Disabled for reduced motion,
 * where scenes show a still instead. `posterFrame: false` keeps the canvas empty until the whole
 * film is ready (for a scene with its own poster photo underneath).
 */
export function useFrameSequence(frames: FrameSet, scene: SceneId, opts: { focus?: { x: number; y: number }; enabled?: boolean; posterFrame?: boolean } = {}) {
  const enabled = opts.enabled ?? true
  const [player] = useState(() => new FramePlayer(opts.focus, opts.posterFrame ?? true))
  if (import.meta.env.DEV) ((window as unknown as { __seq?: Record<string, FramePlayer> }).__seq ??= {})[frames.name] = player
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // attach in a layout effect so the scene's timeline (also a layout effect, run after children's) can render into it
  useLayoutEffect(() => {
    if (canvasRef.current) player.attach(canvasRef.current)
    return () => player.detach()
  }, [player])

  useEffect(() => {
    if (!enabled) return
    return registerSequence({ scene, frames, player })
  }, [player, frames, scene, enabled])

  return { player, canvasRef, frames }
}

/** When the phone/desktop breakpoint flips, reload every sequence at the right size. */
export function useSequenceBreakpoint() {
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    mq.addEventListener('change', refreshSequences)
    return () => mq.removeEventListener('change', refreshSequences)
  }, [])
}

/** Adds a frame scrub to a scene timeline: frames 0 → last over [position, position + duration]. */
export function scrubFrames(tl: gsap.core.Timeline, seq: { player: FramePlayer; frames: FrameSet }, position: number, duration: number, onFrame?: (i: number) => void) {
  const f = { i: 0 }
  seq.player.render(0)
  tl.fromTo(
    f,
    { i: 0 },
    {
      i: seq.frames.count - 1,
      duration,
      ease: 'none',
      onUpdate: () => {
        seq.player.render(f.i)
        onFrame?.(f.i)
      },
    },
    position,
  )
}
