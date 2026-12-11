/**
 * Story v2, "Bihar to Surat": every tunable number and text of the story lives here.
 * Lengths are vh of scroll; scenes share ONE pinned stage and overlap by `overlap` vh, so each
 * hand-off is one continuous move.
 */
import type { StoryLengths, StoryMode } from '../config'
import type { HeapShape } from '../parts/SeedHeap'

/** The story's scenes, in order. */
export const V2_ORDER = ['pond', 'sack', 'roast', 'load', 'journey', 'pack', 'packet'] as const
export type V2Scene = (typeof V2_ORDER)[number]

/**
 * Desktop 1000 − 6×12 = 928vh (9.3 screens) · phones 665 − 6×8 = 617vh (6.2 screens), all scenes.
 */
export const V2_LENGTHS: StoryLengths = {
  lengths: {
    desktop: { pond: 150, sack: 110, roast: 150, load: 120, journey: 200, pack: 140, packet: 130 },
    mobile: { pond: 95, sack: 75, roast: 100, load: 80, journey: 130, pack: 95, packet: 90 },
  } satisfies Record<StoryMode, Record<V2Scene, number>>,
  overlap: { desktop: 12, mobile: 8 },
}

/** Backdrop under the header at the start of each scene: 'dark' = light header text. */
export const V2_TONE: Record<V2Scene, 'light' | 'dark'> = {
  pond: 'light', // misty dawn sky at the top of the frame
  sack: 'light',
  roast: 'dark', // the drying film; cream again from 40% (V2_TONE_SWITCH)
  load: 'light',
  journey: 'light',
  pack: 'light',
  packet: 'light',
}

/** Tone changes inside a scene, at a fraction (0..1) of its scroll: the harvest film is darker than the pond. */
export const V2_TONE_SWITCH: Partial<Record<V2Scene, { at: number; tone: 'light' | 'dark' }>> = {
  pond: { at: 0.3, tone: 'dark' },
  roast: { at: 0.4, tone: 'light' },
}

/** Cover-fit focal points (0..1 of the frame). The seeds in the hands sit just left of centre. */
export const V2_FOCUS = {
  pond: { x: 0.5, y: 0.5 },
  harvest: { x: 0.44, y: 0.5 },
}

export const V2_COPY = {
  pond: {
    title: 'It starts in the ponds of Bihar.',
    body: 'Farmers wade in and gather every seed from the pond bed, by hand.',
  },
  sack: { eyebrow: 'Darbhanga, Bihar', title: 'Collected by hand, sack by sack.', bigWord: 'BIHAR' },
  packet: { title: "From Bihar's ponds to your bowl.", brand: 'Foxbowl.', cta: 'Shop Now' },
  pack: { eyebrow: '1,900 km later', title: 'Packed in Surat.', bigWord: 'SURAT', station: 'Packing' },
  journey: { eyebrow: 'On the road', km: 1900, unit: 'KM', route: 'Darbhanga, Bihar → Surat, Gujarat', bigWord: 'BIHAR → SURAT' },
  load: { eyebrow: 'Darbhanga yard', title: 'Loaded for the long road west.', bigWord: 'LOADING' },
  roast: { dryEyebrow: 'Sun-dried', dryCounter: '2–3 days under the sun', title: 'Sun-dried. Roasted. Never fried.', bigWord: 'ROASTED' },
}

/* ------------------------------------------------------------ scene 2: the sack */
/** sack.webp (trimmed cutout, 900px wide) */
export const SACK = { w: 900, h: 930 }
/** The sack's opening, measured on sack.webp: the white makhana run from u 0.2 to 0.8; the front rim dips to v 0.25 in the middle. */
export const SACK_HEAP: HeapShape = {
  u0: 0.18,
  u1: 0.82,
  top: u => 0.015 + 0.1 * ((u - 0.5) / 0.32) ** 2,
  rim: u => 0.255 - 0.07 * ((u - 0.5) / 0.32) ** 2,
  size: 0.085,
  seed: 21,
}
/** Falling seeds: where each lands on the heap (u across the opening), and its spin. Phones use the first SACK_DROPS_MOBILE. */
export const SACK_DROPS = [0.5, 0.38, 0.62, 0.44, 0.56, 0.32, 0.68, 0.47, 0.53, 0.41].map((u, i) => ({ u, rot: (i % 2 ? -1 : 1) * (140 + i * 23) }))
export const SACK_DROPS_MOBILE = 6

/* ------------------------------------------------------------ scene 3: dried and roasted */
/** kadai-cutout.webp (trimmed cutout, 1200px wide) */
export const KADAI = { w: 1200, h: 654 }
/** The kadai's opening, measured on kadai-cutout.webp: white makhana from u 0.07 to 0.93, mounded to v 0.12; front rim v 0.64 in the middle, 0.5 at the sides. */
export const KADAI_HEAP: HeapShape = {
  u0: 0.07,
  u1: 0.93,
  top: u => 0.115 + 0.22 * ((u - 0.5) / 0.43) ** 2,
  rim: u => 0.645 - 0.15 * ((u - 0.5) / 0.43) ** 2,
  size: 0.042,
  aspect: 1200 / 654,
  seed: 31,
}
/**
 * The pop: white makhana burst up out of the pan and land back on the pile.
 * u, v: where each lands (0..1 of the kadai box); peak: how high it flies, in kadai heights above
 * the rim; img: which makhana cutout (1-4). Phones use the first ROAST_POPS_MOBILE.
 */
export const ROAST_POPS = [
  { u: 0.5, v: 0.17, peak: 1.25, img: 1, rot: 200 },
  { u: 0.34, v: 0.23, peak: 1.0, img: 2, rot: -160 },
  { u: 0.66, v: 0.22, peak: 1.1, img: 3, rot: 180 },
  { u: 0.42, v: 0.15, peak: 1.45, img: 4, rot: -220 },
  { u: 0.58, v: 0.16, peak: 0.9, img: 2, rot: 150 },
  { u: 0.22, v: 0.31, peak: 0.75, img: 1, rot: -140 },
  { u: 0.78, v: 0.3, peak: 0.8, img: 4, rot: 170 },
  { u: 0.28, v: 0.27, peak: 1.15, img: 3, rot: 240 },
  { u: 0.72, v: 0.26, peak: 1.3, img: 1, rot: -190 },
  { u: 0.47, v: 0.2, peak: 0.7, img: 3, rot: 130 },
  { u: 0.15, v: 0.36, peak: 0.6, img: 2, rot: -120 },
  { u: 0.85, v: 0.35, peak: 0.65, img: 4, rot: 160 },
]
export const ROAST_POPS_MOBILE = 8
/** makhana-N.webp sizes */
export const MAKHANA = [
  { w: 812, h: 774 },
  { w: 795, h: 771 },
  { w: 730, h: 712 },
  { w: 647, h: 641 },
]
/** a popped makhana is a little bigger than the seed it came from (fraction of the kadai width) */
export const POP_SIZE = 0.075

/* ------------------------------------------------------------ scene 4: loading (and scene 5's truck) */
/** truck.webp (trimmed cutout, 1400px wide, faces right) */
export const TRUCK = { w: 1400, h: 577 }
/**
 * Measured on truck.webp (0..1 of its box): the open bed runs u 0.03 to 0.74, its side wall from
 * v 0.36 to 0.6 (the sacks stand behind it, on a floor at v 0.6). The tyres touch the ground at v 0.952
 * (wheel centre v 0.80 + tyre radius 88px of 577: scripts/truck-wheels.mjs).
 */
export const TRUCK_BED = { floor: 0.6, ground: 0.952 }
/** sack width as a fraction of the truck's width (its height follows from SACK) */
export const LOAD_SACK_W = 0.2
/**
 * The three sacks, in loading order. bed: where each stands in the truck (u); from: where it waits
 * on the ground (u, bottom v) in truck units, to the right of the cab (off-screen on phones, so the
 * crane brings them in from the side).
 */
export const LOAD_SACKS = [
  { bed: 0.58, from: { u: 1.32, v: TRUCK_BED.ground - 0.5 } },
  { bed: 0.38, from: { u: 1.22, v: TRUCK_BED.ground } },
  { bed: 0.18, from: { u: 1.42, v: TRUCK_BED.ground } },
]

/* ------------------------------------------------------------ scene 6: the Surat packing line */
/**
 * The packing line lives in one box (aspect 1000 x 360, drawn in that viewBox) standing on the same
 * ground line as the truck, to the right of it, off-screen until the view pans over.
 * left / width in vw of the scene before the pan; pan: how far the view moves right (vw).
 */
export const LINE = {
  box: { w: 1000, h: 360 },
  desktop: { left: 81, width: 60, pan: 45 },
  // phones: the pan carries the truck off-screen, so the line gets nearly the full width (the crane brings the sack in from the side, as in scene 4)
  mobile: { left: 104, width: 88, pan: 96 },
  /** in the line box (0..1): the hopper's mouth, the belt, the station, the outfeed table */
  hopper: { u: 0.085, top: 20 / 360 },
  belt: { from: 0.085, to: 0.72, top: 150 / 360 },
  table: 250 / 360,
  makhanaW: 0.042,
  packetW: 0.045,
  /** where the packets stand on the outfeed table (u); phones use the first PACKETS_MOBILE */
  packets: [0.895, 0.94, 0.982],
}
export const LINE_MAKHANA = { desktop: 9, mobile: 5 }
export const PACKETS_MOBILE = 2
/** packet-front.webp */
export const PACKET = { w: 1538, h: 2400 }
