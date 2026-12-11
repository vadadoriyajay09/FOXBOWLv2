import { useEffect, useRef } from 'react'
import seed from '@/assets/cutouts/black-seed.webp'
import { seeded } from '../lib/random'

/**
 * A mound of black makhana seeds laid over the opening of a container photo (the sack and the kadai
 * are photographed full of white popped makhana; before roasting the seeds must be black).
 *
 * Everything is in the container box's own coordinates (u, v: 0..1 of its width and height):
 *  - `top(u)`: the highest point of what must be covered at u (the white mound's outline);
 *  - `rim(u)`: the front rim at u; the heap is clipped there, so it sits INSIDE the container.
 * A dark fill under the seeds hides any gap between them.
 */
export interface HeapShape {
  /** left and right edge of the opening */
  u0: number
  u1: number
  top: (u: number) => number
  rim: (u: number) => number
  /** seed diameter as a fraction of the box width */
  size: number
  /** box width / height (default 1): keeps rows as far apart as columns in a wide container */
  aspect?: number
  seed?: number
}

const SEED = { w: 515, h: 484 }

export function heapSeeds(shape: HeapShape) {
  const r = seeded(shape.seed ?? 11)
  const out: { u: number; v: number; rot: number; s: number }[] = []
  const step = shape.size * 0.62
  for (let u = shape.u0 + step / 2; u <= shape.u1 - step / 2; u += step) {
    const vStep = step * (shape.aspect ?? 1)
    for (let v = shape.top(u) + vStep * 0.2; v <= shape.rim(u) + vStep * 0.6; v += vStep * 0.8) {
      out.push({ u: u + r.range(-0.25, 0.25) * step, v: v + r.range(-0.2, 0.2) * vStep, rot: r.range(0, 360), s: r.range(0.88, 1.12) })
    }
  }
  return out.sort((a, b) => a.v - b.v) // back to front
}

const MAX_DPR = 1.5
let seedImage: Promise<HTMLImageElement> | null = null
function loadSeed() {
  seedImage ??= new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => img.decode().catch(() => undefined).then(() => resolve(img))
    img.onerror = reject
    img.src = seed
  })
  return seedImage
}

/**
 * Drawn once into one canvas (and again only on resize), so the browser composites one bitmap
 * instead of dozens of rotated <img> layers: no hitch the first time the scene paints.
 */
export function SeedHeap({ shape, load = true, className = '' }: { shape: HeapShape; load?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !load) return
    let cancelled = false
    let img: HTMLImageElement | null = null
    const seeds = heapSeeds(shape)

    const draw = () => {
      if (!img || cancelled) return
      const box = canvas.parentElement!.getBoundingClientRect()
      if (!box.width) return
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      canvas.width = Math.round(box.width * dpr)
      canvas.height = Math.round(box.height * dpr)
      const W = canvas.width
      const H = canvas.height
      const ctx = canvas.getContext('2d')!
      ctx.clearRect(0, 0, W, H)
      ctx.save()
      // clip only along the front rim (free above and to the sides), so the heap sits inside the container
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(W, 0)
      ctx.lineTo(W, shape.rim(shape.u1) * H)
      for (let i = 0; i <= 24; i++) {
        const u = shape.u1 - ((shape.u1 - shape.u0) * i) / 24
        ctx.lineTo(u * W, shape.rim(u) * H)
      }
      ctx.lineTo(0, shape.rim(shape.u0) * H)
      ctx.closePath()
      ctx.clip()
      // dark bed under the seeds, so no white shows between them
      const mid = (shape.u0 + shape.u1) / 2
      const top = (shape.top(mid) + shape.size * 0.25) * H
      const bottom = (shape.rim(mid) + 0.12) * H
      const cx = mid * W
      const rx = ((shape.u1 - shape.u0 - 0.02) / 2) * W
      const ry = (bottom - top) / 2
      const g = ctx.createRadialGradient(cx, top + ry * 0.8, 0, cx, top + ry * 0.8, rx)
      g.addColorStop(0, '#2a221c')
      g.addColorStop(0.7, '#17110d')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.ellipse(cx, top + ry, rx, ry, 0, 0, Math.PI * 2)
      ctx.fill()
      // the seeds, back to front
      for (const sd of seeds) {
        const w = shape.size * sd.s * W
        const h = (w * SEED.h) / SEED.w
        ctx.save()
        ctx.translate(sd.u * W, sd.v * H)
        ctx.rotate((sd.rot * Math.PI) / 180)
        ctx.drawImage(img, -w / 2, -h / 2, w, h)
        ctx.restore()
      }
      ctx.restore()
      canvas.dataset.ready = 'true'
    }

    loadSeed().then(i => {
      img = i
      draw()
    }, () => undefined)
    const ro = new ResizeObserver(draw)
    ro.observe(canvas.parentElement!)
    return () => {
      cancelled = true
      ro.disconnect()
    }
  }, [shape, load])

  return <canvas ref={ref} aria-hidden data-heap data-anim data-ready="false" className={`pointer-events-none absolute inset-0 h-full w-full data-[ready=false]:opacity-0 ${className}`} />
}
