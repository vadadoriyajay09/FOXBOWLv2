// The story film's frame URLs, built from the manifest written by `npm run frames`
// (scripts/extract-frames.mjs). Frames are static files under public/sequences/<name>/<version>/;
// nothing is fetched until a scene asks for its frames (see registry.ts).
import manifest from './manifest.json'

export type SequenceName = keyof typeof manifest

export interface FrameSet {
  name: SequenceName
  desktop: string[]
  /** same as desktop when the video is not wider than 800px */
  mobile: string[]
  count: number
  /** width / height of the frames */
  aspect: number
  /** the last frame at desktop size (reduced-motion still) */
  last: string
}

const BASE = import.meta.env.BASE_URL

export function frameSet(name: SequenceName): FrameSet {
  const m = manifest[name] as { version: string; frames: number; sets: { desktop: { w: number; h: number }; mobile?: unknown } }
  const urls = (mode: string) => Array.from({ length: m.frames }, (_, i) => `${BASE}sequences/${name}/${m.version}/${mode}/${String(i + 1).padStart(4, '0')}.webp`)
  const desktop = urls('desktop')
  return { name, desktop, mobile: m.sets.mobile ? urls('mobile') : desktop, count: m.frames, aspect: m.sets.desktop.w / m.sets.desktop.h, last: desktop[desktop.length - 1] }
}

export const FILM = {
  pondIntro: frameSet('pond-intro'),
  harvest: frameSet('harvest'),
  drying: frameSet('drying-timelapse'),
}
