// Converts ./assets into optimised WebP under src/assets and copies brand files to public/.
// Originals in ./assets are never modified.
//
//   npm run images            -> process only sources that changed since the last run
//   npm run images -- --force -> re-process everything
//
// Runs automatically before `dev` and `build`, and the Vite plugin in vite.config.ts re-runs it
// whenever a file under ./assets changes while the dev server is up (e.g. a new pond.png).
// Cutouts need their rembg output first: `python scripts/remove-bg.py`.
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const A = p => join(ROOT, 'assets', p)
const OUT = p => join(ROOT, 'src', 'assets', p)
const CUT = p => join(ROOT, '.cache', 'cutouts', p)
const MANIFEST = join(ROOT, '.cache', 'images-manifest.json')
const MAX_W = 2400
const Q = 80
const PACKET_SM = 640
const FORCE = process.argv.includes('--force')

/* ------------------------------------------------------------------ jobs */
// Gemini adds a small ✦ near the bottom-right corner (about 7-12% in from the right edge).
// We crop it out proportionally and keep the aspect ratio. Measured on the current files:
//   16:9 1344x756 -> star x≈1194-1244 -> keep left 88.1% (1184x666, vertically centred)
//   1:1  1024     -> star x≈829-884   -> keep left 79.7% (816x816,  vertically centred)
// If a replacement image has no watermark, add its name to NO_WATERMARK.
const NO_WATERMARK = new Set([])

function watermarkCrop(name, w, h) {
  if (NO_WATERMARK.has(name)) return null
  const keep = Math.abs(w / h - 1) < 0.02 ? 816 / 1024 : 1184 / 1344
  const width = Math.floor(w * keep)
  const height = Math.round((width * h) / w)
  return { left: 0, top: Math.floor((h - height) / 2), width, height }
}

const PHOTOS = ['pond', 'pod', 'harvest', 'drying', 'kadai', 'lifestyle-cheese', 'lifestyle-classic', 'lifestyle-extra', 'square/lifestyle-cheese', 'square/lifestyle-classic']
const CUTOUTS = ['leaves', 'black-seed', 'makhana-1', 'makhana-2', 'makhana-3', 'makhana-4', 'truck', 'sack', 'kadai-cutout']
// Story v2 objects are never shown large: a full 2400px bitmap only costs decode and raster time
// the first time a scene paints. Widths cover 1.5x pixel density at their largest on-screen size.
const CUTOUT_W = { sack: 900, 'kadai-cutout': 1200, truck: 1400 }
const PACKETS = ['packet-front', 'packet-back', 'packet-100g', 'combo-2', 'combo-3']
const PUBLIC_FILES = ['logo.png', 'favicon.ico', 'favicon.svg', 'favicon-96x96.png', 'apple-touch-icon.png', 'web-app-manifest-192x192.png', 'web-app-manifest-512x512.png']

/** Each job: the source files it reads (for change detection), the output, and how to build it. */
const jobs = [
  ...PHOTOS.map(name => ({
    id: `story/${name}`,
    inputs: [A(`story/${name}.png`)],
    out: OUT(`story/${name}.webp`),
    run: async out => {
      const src = A(`story/${name}.png`)
      const { width, height } = await sharp(src).metadata()
      const crop = watermarkCrop(name, width, height)
      let img = sharp(src)
      if (crop) img = img.extract(crop)
      return save(img.removeAlpha().resize({ width: MAX_W, withoutEnlargement: true }).webp({ quality: Q }), out, crop ? `✦ crop ${crop.width}x${crop.height}` : 'no crop')
    },
  })),
  ...CUTOUTS.map(name => ({
    id: `cutouts/${name}`,
    // the original is listed too, so replacing it flags the cutout as stale even before rembg re-runs
    inputs: [A(`story/${name}.png`), CUT(`${name}.png`)],
    requires: CUT(`${name}.png`),
    staleIfNewer: A(`story/${name}.png`), // original replaced after rembg ran -> rembg must run again
    out: OUT(`cutouts/${name}.webp`),
    run: async out => {
      const { data, info } = await sharp(CUT(`${name}.png`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
      // Clear any near-white, semi-transparent trace of the ✦ (box measured on 1024px originals, scaled).
      const s = info.width / 1024
      for (let y = Math.round(790 * s); y < Math.min(info.height, Math.round(900 * s)); y++)
        for (let x = Math.round(800 * s); x < Math.min(info.width, Math.round(910 * s)); x++) {
          const i = (y * info.width + x) * 4
          if (data[i] > 200 && data[i + 1] > 200 && data[i + 2] > 200 && data[i + 3] < 200) data[i + 3] = 0
        }
      const cleaned = await sharp(data, { raw: info }).png().toBuffer()
      return save(sharp(cleaned).extract(await alphaBox(cleaned, 16, 0.02)).resize({ width: CUTOUT_W[name] ?? MAX_W, withoutEnlargement: true }).webp({ quality: Q, alphaQuality: 90 }), out)
    },
  })),
  // full size (product gallery zoom) + "-sm" 640px (cards, cart, story). See src/lib/responsive.ts.
  ...PACKETS.flatMap(name =>
    [
      ['', MAX_W],
      ['-sm', PACKET_SM],
    ].map(([suffix, w]) => ({
      id: `packets/${name}${suffix}`,
      // front and back share one crop box (measured on the front) so the Scene 7 flip lines up
      inputs: name === 'packet-back' ? [A('packets/packet-back.png'), A('packets/packet-front.png')] : [A(`packets/${name}.png`)],
      out: OUT(`packets/${name}${suffix}.webp`),
      run: async out => {
        const src = A(`packets/${name}.png`)
        const box = await alphaBox(name === 'packet-back' ? A('packets/packet-front.png') : src, 128, 0.03)
        const cropped = await sharp(src).extract(box).png().toBuffer()
        return save(sharp(cropped).resize({ width: w, height: MAX_W, fit: 'inside', withoutEnlargement: true }).webp({ quality: Q, alphaQuality: 90 }), out)
      },
    })),
  ),
  {
    // the truck's real wheels as spinning discs (story v2): re-cut whenever truck.webp changes
    id: 'cutouts/truck-wheels',
    inputs: [OUT('cutouts/truck.webp'), join(ROOT, 'scripts', 'truck-wheels.mjs')],
    out: OUT('cutouts/truck-wheels.json'),
    run: async () => (await import('./truck-wheels.mjs')).makeTruckWheels(OUT('cutouts/truck.webp'), OUT('cutouts')),
  },
  {
    id: 'brand/logo',
    inputs: [A('brand/logo.png')],
    out: OUT('brand/logo.webp'),
    run: out => save(sharp(A('brand/logo.png')).resize({ width: 200, withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 100 }), out), // shown ≤ 64px wide
  },
  ...PUBLIC_FILES.map(f => ({
    id: `public/${f}`,
    inputs: [A(`brand/${f}`)],
    out: join(ROOT, 'public', f),
    run: async out => {
      copyFileSync(A(`brand/${f}`), out)
      return 'copied'
    },
  })),
]

/* --------------------------------------------------------------- helpers */
async function save(pipeline, out, note = '') {
  const info = await pipeline.toFile(out)
  return `${info.width}x${info.height}  ${Math.round(statSync(out).size / 1024)}KB ${note}`.trim()
}

// Bounding box of pixels with alpha >= minAlpha (+ margin). sharp.trim() can't be used on the packets:
// a faint full-canvas shadow (alpha 10-127) means nothing is "background" to trim.
async function alphaBox(src, minAlpha, marginPct) {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] >= minAlpha) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
  const m = Math.round(Math.max(x1 - x0, y1 - y0) * marginPct)
  const left = Math.max(0, x0 - m), top = Math.max(0, y0 - m)
  return { left, top, width: Math.min(info.width, x1 + m + 1) - left, height: Math.min(info.height, y1 + m + 1) - top }
}

const SCRIPT_HASH = createHash('sha1').update(readFileSync(fileURLToPath(import.meta.url))).digest('hex').slice(0, 12)
const fingerprint = files =>
  createHash('sha1')
    .update(SCRIPT_HASH)
    .update(files.map(f => (existsSync(f) ? createHash('sha1').update(readFileSync(f)).digest('hex') : 'missing')).join('|'))
    .digest('hex')

/* ------------------------------------------------------------------- run */
const manifest = !FORCE && existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {}
const rel = p => relative(ROOT, p).replaceAll('\\', '/')
const done = [], missing = [], failed = []
let skipped = 0

for (const job of jobs) {
  if (job.requires && !existsSync(job.requires)) {
    missing.push(job.id)
    continue
  }
  if (job.staleIfNewer && statSync(job.staleIfNewer).mtimeMs > statSync(job.requires).mtimeMs) {
    missing.push(`${job.id} (original changed)`)
    continue
  }
  const fp = fingerprint(job.inputs)
  if (manifest[job.id] === fp && existsSync(job.out)) {
    skipped++
    continue
  }
  try {
    mkdirSync(dirname(job.out), { recursive: true })
    done.push(`${rel(job.out)}  ${await job.run(job.out)}`)
    manifest[job.id] = fp
  } catch (err) {
    failed.push(`${job.id}: ${err.message}`)
  }
}

mkdirSync(dirname(MANIFEST), { recursive: true })
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2))

console.log(done.length ? `[images] processed ${done.length}, unchanged ${skipped}\n  ${done.join('\n  ')}` : `[images] all ${skipped} up to date`)
if (missing.length) console.warn(`[images] ⚠ no rembg output for: ${missing.join(', ')}. Run: npm run cutouts`)
if (failed.length) {
  console.error(`[images] ✖ failed:\n  ${failed.join('\n  ')}`)
  process.exitCode = 1
}
