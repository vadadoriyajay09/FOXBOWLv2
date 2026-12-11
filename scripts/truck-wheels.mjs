// Cuts the truck's two real wheels out of src/assets/cutouts/truck.webp as clean, perfectly round
// discs, so the story can spin them over the originals (story v2, scenes 4-5). Run by
// process-images.mjs whenever truck.webp changes; writes:
//   src/assets/cutouts/truck-wheel-rear.webp, truck-wheel-front.webp
//   src/assets/cutouts/truck-wheels.json   (centres and disc size, in truck.webp pixels)
//
// How:
// 1. Centre: a circle fitted to the outer edge of each orange rim. The rims are complete, unobstructed
//    circles; the tyres are not (flattened where they meet the ground, dark chassis behind the top).
// 2. Tyre edge per angle: the alpha edge on the clean lower arc (clamped to the tyre's real 85-91.5px
//    range: readings beyond hit the mudflap / step); the top, hidden against the chassis, is 90.5px.
// 3. Disc: inside the rim, the photo as is; the tyre band is remapped radially so the real edge lands
//    on one circle of radius DISC_R, which covers the original tyre everywhere. Nothing in front of the
//    tyres crosses that circle (the bed struts and the mudguard pass just outside it), so no overlay is
//    needed on top of the spinning discs.
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** first guesses (truck.webp pixels, 1400 wide); the fit refines them */
const GUESS = { rear: [372, 456], front: [1145, 456] }
const DISC_R = 92
const TOP_R = 90.5
const EDGE = [85, 91.5]

export async function makeTruckWheels(truckPath, outDir) {
  const { data, info } = await sharp(truckPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const W = info.width
  const H = info.height
  const scale = W / 1400
  const at = (x, y) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x < 0 || y < 0 || x >= W || y >= H) return [0, 0, 0, 0]
    const i = (y * W + x) * 4
    return [data[i], data[i + 1], data[i + 2], data[i + 3]]
  }
  const orange = ([r, g, b, a]) => a > 200 && r > 110 && r - b > 55 && r - g > 25

  const out = { W, H, discR: DISC_R * scale, size: Math.round((DISC_R * 2 + 2) * scale) }
  for (const name of ['rear', 'front']) {
    // 1. rim fit
    let c = { cx: GUESS[name][0] * scale, cy: GUESS[name][1] * scale, r: 0 }
    for (let it = 0; it < 5; it++) {
      const pts = []
      for (let deg = 0; deg < 360; deg += 2) {
        const t = (deg * Math.PI) / 180
        let last = -1
        let gap = 0
        for (let s = 25 * scale; s < 90 * scale; s += 0.5) {
          if (orange(at(c.cx + Math.cos(t) * s, c.cy + Math.sin(t) * s))) {
            last = s
            gap = 0
          } else if (last > 0 && ++gap >= 12) break
        }
        if (last > 0) pts.push([c.cx + Math.cos(t) * last, c.cy + Math.sin(t) * last])
      }
      let f = fitCircle(pts)
      f = fitCircle(pts.filter(p => Math.abs(Math.hypot(p[0] - f.cx, p[1] - f.cy) - f.r) < 2))
      c = f
    }
    if (!(c.r > 40 * scale && c.r < 60 * scale)) throw new Error(`${name} rim fit failed (r=${c.r.toFixed(1)}): has truck.webp changed shape?`)

    // 2. tyre edge per degree on the lower arc, smoothed
    const raw = new Array(360).fill(null)
    for (let deg = 20; deg <= 160; deg++) {
      const t = (deg * Math.PI) / 180
      for (let s = 70 * scale; s < 110 * scale; s += 0.25)
        if (at(c.cx + Math.cos(t) * s, c.cy + Math.sin(t) * s)[3] < 128) {
          raw[deg] = s
          break
        }
    }
    const edge = deg => {
      const d = ((Math.round(deg) % 360) + 360) % 360
      if (raw[d] == null) return TOP_R * scale
      let a = 0
      let n = 0
      for (let k = -4; k <= 4; k++) {
        const v = raw[(d + k + 360) % 360]
        if (v != null) {
          a += v
          n++
        }
      }
      return Math.min(EDGE[1] * scale, Math.max(EDGE[0] * scale, a / n))
    }

    // 3. the disc
    const S = out.size
    const R = DISC_R * scale
    const RIM = c.r + 1.5 * scale
    const px = Buffer.alloc(S * S * 4)
    for (let j = 0; j < S; j++)
      for (let i = 0; i < S; i++) {
        const dx = i + 0.5 - S / 2
        const dy = j + 0.5 - S / 2
        const d = Math.hypot(dx, dy)
        if (d > R + 0.75) continue
        const ang = Math.atan2(dy, dx)
        // land the real edge 0.6px inside the disc edge, so no background is ever sampled
        const sd = d > RIM ? RIM + ((d - RIM) * (edge((ang * 180) / Math.PI) - 0.6 - RIM)) / (R - RIM) : d
        const col = bilinear(data, W, H, c.cx + Math.cos(ang) * sd, c.cy + Math.sin(ang) * sd)
        const o = (j * S + i) * 4
        px[o] = col[0]
        px[o + 1] = col[1]
        px[o + 2] = col[2]
        px[o + 3] = Math.round(255 * Math.max(0, Math.min(1, R + 0.75 - d))) // opaque: hides the original wheel
      }
    await sharp(px, { raw: { width: S, height: S, channels: 4 } }).webp({ quality: 88, alphaQuality: 100 }).toFile(join(outDir, `truck-wheel-${name}.webp`))
    out[name] = { cx: +c.cx.toFixed(2), cy: +c.cy.toFixed(2), rimR: +c.r.toFixed(2) }
  }
  writeFileSync(join(outDir, 'truck-wheels.json'), JSON.stringify(out, null, 2) + '\n')
  return `rear (${out.rear.cx}, ${out.rear.cy}) front (${out.front.cx}, ${out.front.cy}) disc ${out.size}px`
}

/** algebraic least-squares circle fit */
function fitCircle(pts) {
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxz = 0, syz = 0, sz = 0
  for (const [x, y] of pts) {
    const z = x * x + y * y
    sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; sxz += x * z; syz += y * z; sz += z
  }
  const M = [[sxx, sxy, sx, sxz], [sxy, syy, sy, syz], [sx, sy, pts.length, sz]]
  for (let i = 0; i < 3; i++) {
    let p = i
    for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r
    ;[M[i], M[p]] = [M[p], M[i]]
    for (let r = 0; r < 3; r++)
      if (r !== i) {
        const f = M[r][i] / M[i][i]
        for (let k = i; k < 4; k++) M[r][k] -= f * M[i][k]
      }
  }
  const cx = M[0][3] / M[0][0] / 2
  const cy = M[1][3] / M[1][1] / 2
  return { cx, cy, r: Math.sqrt(M[2][3] / M[2][2] + cx * cx + cy * cy) }
}

function bilinear(data, W, H, x, y) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = x - x0
  const fy = y - y0
  const o = [0, 0, 0, 0]
  for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
    const xx = Math.min(W - 1, Math.max(0, x0 + dx))
    const yy = Math.min(H - 1, Math.max(0, y0 + dy))
    const i = (yy * W + xx) * 4
    const a = data[i + 3] / 255
    o[0] += data[i] * a * w
    o[1] += data[i + 1] * a * w
    o[2] += data[i + 2] * a * w
    o[3] += a * w
  }
  return o[3] > 0 ? [o[0] / o[3], o[1] / o[3], o[2] / o[3]] : [0, 0, 0]
}
