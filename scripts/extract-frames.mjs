// Turns the story videos in ./assets/story/*.mp4 into scroll-scrubbed WebP frame sequences:
//   public/sequences/<name>/<version>/desktop/0001.webp …   (≤1280px wide)
//   public/sequences/<name>/<version>/mobile/0001.webp …    (≤720px wide; only when the video is wider than 720)
// At most 24 frames per second of video (FPS): more frames would add bytes and decode work, not smoothness.
// plus src/features/story/sequence/manifest.json (version, frame count, sizes, bytes) that the site reads.
// <version> is a content hash: replacing a video gives new URLs, so browsers never show stale frames.
// (Frames live in public/, not src/: hundreds of imported image URLs would each be a module in dev.)
//
//   npm run frames            -> extract only videos that changed (same file name replaced = re-extracted)
//   npm run frames -- --force -> extract everything again
//
// Runs before `dev` and `build`, and the dev server re-runs it when an .mp4 in ./assets changes.
// Frames are never upscaled: a 640px video gives 640px frames (more pixels would add bytes, not detail).
// The ✦ watermark is left in for now (the clean replacements will not have it).
import sharp from 'sharp'
import ffmpegPath from 'ffmpeg-static'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = name => join(ROOT, 'assets', 'story', `${name}.mp4`)
const OUT = join(ROOT, 'public', 'sequences')
const MANIFEST = join(ROOT, 'src', 'features', 'story', 'sequence', 'manifest.json')
const CACHE = join(ROOT, '.cache', 'frames-manifest.json')
const POSTERS = join(ROOT, 'src', 'assets', 'story', 'posters')
const FORCE = process.argv.includes('--force')

/**
 * The film, in story order. `reverse: true` plays a clip backwards; `quality` overrides the WebP quality;
 * `start`/`end` (seconds) keep only part of a clip; `poster: true` also writes the first frame to
 * src/assets/story/posters/<name>.webp (a stable path for index.html's first paint);
 * `fps` lowers the frame rate below FPS; `denoise` runs a light temporal denoise (hqdn3d) first, which removes codec/timelapse flicker that costs bytes.
 * harvest.mp4 already runs hands-in-water → hands rising with seeds, so it plays forward (re-checked
 * with the 720p replacement, Dec 2026: same direction).
 */
export const SEQUENCES = [
  // story v2 lead-in: the wide misty pond (the clip's end is a lotus-bud close-up)
  { name: 'pond-intro', start: 0, end: 2, poster: true },
  { name: 'harvest', reverse: false },
  // fine basket weave + timelapse flicker; the light moves slowly, so 16 frames a second are enough
  { name: 'drying-timelapse', quality: 50, denoise: true, fps: 16 },
]
const WIDTH = { desktop: 1280, mobile: 720 }
const FPS = 24
// WebP quality: tested against the h264 sources at 2x zoom; above this only the codec noise gets sharper.
const QUALITY = w => (w > 720 ? 58 : 60)

const scriptHash = createHash('sha1').update(readFileSync(fileURLToPath(import.meta.url))).digest('hex').slice(0, 10)
const fileHash = p => createHash('sha1').update(readFileSync(p)).digest('hex').slice(0, 16)
const cache = !FORCE && existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
const manifestPath = MANIFEST
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {}
mkdirSync(OUT, { recursive: true })
mkdirSync(dirname(CACHE), { recursive: true })

function videoSize(src) {
  try {
    execFileSync(ffmpegPath, ['-hide_banner', '-i', src], { stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (e) {
    const m = /Video:.*?, (\d{2,5})x(\d{2,5})[, ]/.exec(String(e.stderr))
    if (m) return { w: +m[1], h: +m[2] }
  }
  throw new Error(`could not read the video size of ${src}`)
}

const kb = b => `${Math.round(b / 1024)}KB`
let changed = 0
for (const seq of SEQUENCES) {
  const src = SRC(seq.name)
  if (!existsSync(src)) {
    console.warn(`[frames] missing assets/story/${seq.name}.mp4, skipped`)
    continue
  }
  const fp = `${fileHash(src)}:${scriptHash}`
  const version = createHash('sha1').update(fp).digest('hex').slice(0, 8)
  if (cache[seq.name] === fp && manifest[seq.name]?.version === version && existsSync(join(OUT, seq.name, version, 'desktop', '0001.webp'))) continue

  const t0 = Date.now()
  const { w, h } = videoSize(src)
  const tmp = join(ROOT, '.cache', 'frames', seq.name)
  rmSync(tmp, { recursive: true, force: true })
  mkdirSync(tmp, { recursive: true })
  execFileSync(ffmpegPath, ['-hide_banner', '-loglevel', 'error', '-y', ...(seq.start != null ? ['-ss', String(seq.start)] : []), '-i', src, ...(seq.end != null ? ['-t', String(seq.end - (seq.start ?? 0))] : []), '-an', '-fps_mode', 'passthrough', '-vf', [`fps=${seq.fps ?? FPS}`, ...(seq.denoise ? ['hqdn3d=1.5:1.5:6:6'] : [])].join(','), join(tmp, '%04d.png')])
  let frames = readdirSync(tmp).filter(f => f.endsWith('.png')).sort()
  if (seq.reverse) frames = frames.reverse()

  rmSync(join(OUT, seq.name), { recursive: true, force: true })
  const entry = { version, frames: frames.length, source: { w, h }, sets: {} }
  for (const [mode, max] of Object.entries(WIDTH)) {
    const width = Math.min(max, w)
    // a mobile set identical to the desktop one is not written twice
    if (mode === 'mobile' && width === entry.sets.desktop.w) break
    const dir = join(OUT, seq.name, version, mode)
    mkdirSync(dir, { recursive: true })
    let bytes = 0
    const height = Math.round((width * h) / w)
    for (let i = 0; i < frames.length; i += 8) {
      await Promise.all(
        frames.slice(i, i + 8).map(async (f, k) => {
          const out = join(dir, `${String(i + k + 1).padStart(4, '0')}.webp`)
          await sharp(join(tmp, f)).resize({ width, withoutEnlargement: true })
            .webp({ quality: seq.quality ?? QUALITY(width), effort: 5, smartSubsample: true }).toFile(out)
          bytes += statSync(out).size
        }),
      )
    }
    entry.sets[mode] = { w: width, h: height, bytes }
  }
  if (seq.poster) {
    const posterOut = join(POSTERS, `${seq.name}.webp`)
    mkdirSync(POSTERS, { recursive: true })
    await sharp(join(tmp, frames[0])).resize({ width: Math.min(WIDTH.desktop, w), withoutEnlargement: true }).webp({ quality: 72 }).toFile(posterOut)
  }
  rmSync(tmp, { recursive: true, force: true })
  manifest[seq.name] = entry
  cache[seq.name] = fp
  changed++
  const sets = Object.entries(entry.sets).map(([m, s]) => `${m} ${s.w}px ${kb(s.bytes)}`).join(' · ')
  console.log(`[frames] ${seq.name}: ${frames.length} frames${seq.reverse ? ' (reversed)' : ''} · ${sets} · ${((Date.now() - t0) / 1000).toFixed(1)}s`)
}

// drop sequences that are no longer in the list
for (const dir of readdirSync(OUT)) {
  if (!SEQUENCES.some(s => s.name === dir)) {
    rmSync(join(OUT, dir), { recursive: true, force: true })
    delete manifest[dir]
    console.log(`[frames] removed old sequence ${dir}`)
  }
}

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
writeFileSync(CACHE, JSON.stringify(cache, null, 2))
if (!changed) console.log(`[frames] all ${SEQUENCES.length} sequences up to date`)
