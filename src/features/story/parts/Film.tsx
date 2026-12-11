import type { RefObject } from 'react'
import { Vignette } from './Vignette'

/**
 * One full-bleed film layer: a scrubbed canvas (over an optional poster photo), with the soft edge
 * vignette that keeps hand-offs seamless. Hidden until its scene fades it in. The canvas shows the
 * film's first frame as its poster until every frame has decoded, then fades to the live film
 * (FramePlayer sets data-state).
 */
export function Film({ canvasRef, poster, layer, hidden = true, vignette = 1 }: { canvasRef: RefObject<HTMLCanvasElement | null>; poster?: string; layer: string; hidden?: boolean; vignette?: number }) {
  return (
    <div data-film={layer} data-anim className={`absolute inset-0 ${hidden ? 'opacity-0' : ''}`}>
      {poster && <img src={poster} alt="" aria-hidden loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
      <canvas ref={canvasRef} aria-hidden data-state="empty" className="absolute inset-0 h-full w-full transition-opacity duration-300 data-[state=empty]:opacity-0" />
      {vignette > 0 && <Vignette strength={vignette} />}
    </div>
  )
}

/** Reduced-motion still: one picture for the scene. */
export function Still({ src, alt, position = '50% 50%' }: { src: string; alt: string; position?: string }) {
  return <img src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
}
