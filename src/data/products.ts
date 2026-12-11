/**
 * Foxbowl product catalogue.
 * Flavours (client, Dec 2026): Cheese, Peri Peri, Cream & Onion, Pudina (Mint).
 * Peri Peri, Cream & Onion and Pudina have no packet photo yet: they reuse packet-front as a
 * placeholder (images.placeholder = true) and have no confirmed price or pack size.
 * Source: assets/old-reference/products.ts (old site), remapped to the new packet images.
 *
 * ⚠ Needs client confirmation (see TODO markers):
 *  - Prices and pack sizes for all flavours (asked client).
 *  - Real product names: the 200g and 100g packs had the identical name
 *    "Classic Makhana & Cheese Maniya Masala Makhana".
 *  - "Maniya" (old data) vs "Mania" (printed on the packet sachet).
 *  - Prices: the old data had none.
 *  - Combos are named "Classic" but their Meesho listings say "Cheese Makhana … with masala sachet".
 *  - Ingredients list only makhana + pink salt, but the pack contains a Cheese Mania Masala sachet.
 *  - Flipkart links are placeholders ("https://flipkart.com").
 */
import packetFront from '@/assets/packets/packet-front.webp'
import packetBack from '@/assets/packets/packet-back.webp'
import packet100g from '@/assets/packets/packet-100g.webp'
import combo2 from '@/assets/packets/combo-2.webp'
import combo3 from '@/assets/packets/combo-3.webp'
import lifestyleCheeseSq from '@/assets/story/square/lifestyle-cheese.webp'
import lifestyleClassicSq from '@/assets/story/square/lifestyle-classic.webp'

export type Flavour = 'cheese' | 'peri-peri' | 'cream-onion' | 'pudina'

export interface NutritionRow {
  label: string
  /** per 100g */
  value: string
}

/** 0–5 per axis, shown as the taste meter. TODO(client): confirm. */
export interface Taste {
  heat: number
  tang: number
  savoury: number
  freshness: number
}

export interface Product {
  /** URL slug: /product/:slug (kept identical to the old site's ids) */
  slug: string
  /** SKUs that share a flavour; the product page's size picker switches between them */
  family: Flavour
  kind: 'single' | 'combo'
  name: string
  /** short line shown on cards */
  highlight: string
  description: string
  fullDescription: string
  /** null until the client confirms the pack size */
  weight: string | null
  /** total grams, for sorting and size filters (null = unconfirmed) */
  grams: number | null
  /** number of packs in the box */
  packs: number
  flavours: Flavour[]
  /** INR. null until the client confirms pricing. */
  price: number | null
  mrp: number | null
  badge?: string
  images: {
    front: string
    /** shown on hover in the shop and in the front/back toggle */
    back: string
    gallery: string[]
    /** true when this flavour has no packet photo of its own yet */
    placeholder?: boolean
  }
  ingredients: string
  storage: string
  tagline: string
  origin: string
  benefits: string[]
  nutrition: NutritionRow[]
  links: {
    amazon: string | null
    flipkart: string | null
    meesho: string | null
  }
}

/* Shared copy, identical across all four products in the old data */
const NUTRITION: NutritionRow[] = [
  { label: 'Energy', value: '396 kcal' },
  { label: 'Protein', value: '14.2 g' },
  { label: 'Fibre', value: '8.8 g' },
  { label: 'Calcium', value: '58.2 mg' },
  { label: 'Iron', value: '1.4 mg' },
  { label: 'Magnesium', value: '210 mg' },
]

const BENEFITS = [
  'Hygienic: supports health & stamina',
  'Cholesterol free',
  'Supports immunity',
  'Gluten free',
  'Rich in protein & fibre',
  'Low-calorie snack',
]

const COMMON = {
  ingredients: '100% organic makhana (fox nuts), Himalayan pink salt', // TODO(client): add Cheese Mania Masala sachet ingredients
  storage: 'Store in a cool, dry place away from direct sunlight. Once opened, best consumed within 30 days.',
  tagline: 'हर दाने में माँ का प्यार',
  origin: 'India',
  benefits: BENEFITS,
  nutrition: NUTRITION,
}

const FULL_DESC =
  'Delicious roasted makhana that is perfectly crunchy and full of flavour, a healthy snack for any time of day. 100% organic and handpicked premium quality. Each batch is carefully selected, roasted and packed with care so you receive only the finest makhana.'

export const products: Product[] = [
  {
    slug: 'roasted-makhana-200g',
    family: 'cheese',
    kind: 'single',
    name: 'High Protein Makhana with Cheese Mania Masala, 200g', // TODO(client): old name duplicated the 100g name
    highlight: 'Premium roasted snacking',
    description:
      'Slow-roasted makhana seasoned with a pinch of Himalayan pink salt, plus a Cheese Mania Masala sachet to toss in when you want more.',
    fullDescription: FULL_DESC,
    weight: '200 g',
    grams: 200,
    packs: 1,
    flavours: ['cheese'], // pack contains a Cheese Mania Masala sachet
    price: null, // TODO(client)
    mrp: null,
    badge: 'Bestseller',
    images: { front: packetFront, back: packetBack, gallery: [packetFront, packetBack, lifestyleCheeseSq, lifestyleClassicSq] },
    ...COMMON,
    links: {
      amazon: 'https://amzn.in/d/08kLacBV',
      flipkart: null, // TODO(client): old value was a placeholder
      meesho:
        'https://www.meesho.com/foxbowl-cheese-masala-makhana-lotus-pops-healthy-snacks-naturally-fat-free-quality-trust-jumbo-size-200gm/p/dzwnca?ms=2&source=Meri+Shop',
    },
  },
  {
    slug: 'roasted-makhana-100g',
    family: 'cheese',
    kind: 'single',
    name: 'High Protein Makhana with Cheese Mania Masala, 100g', // TODO(client): old name duplicated the 200g name
    highlight: 'Healthy organic bites',
    description:
      'Our everyday pouch: slow-roasted makhana with Himalayan pink salt and a Cheese Mania Masala sachet. Just right for one or two.',
    fullDescription: FULL_DESC,
    weight: '100 g',
    grams: 100,
    packs: 1,
    flavours: ['cheese'], // pack contains a Cheese Mania Masala sachet
    price: null, // TODO(client)
    mrp: null,
    images: { front: packet100g, back: packetBack, gallery: [packet100g, packetBack, lifestyleClassicSq, lifestyleCheeseSq] },
    ...COMMON,
    links: {
      amazon: 'https://www.amazon.in/dp/B0GPX65PTT',
      flipkart: null,
      meesho:
        'https://www.meesho.com/foxbowl-high-protein-rosted-makhana-100g-healthy-snack-roasted-crunchy-with-cheese-masala-pouch/p/cwvzdi?ms=2&source=Meri+Shop',
    },
  },
  {
    slug: 'roasted-makhana-combo-2',
    family: 'cheese',
    kind: 'combo',
    name: 'Classic Makhana Combo, Pack of 2', // TODO(client): Meesho listing says "Cheese Makhana"
    highlight: 'Double delight pack',
    description: 'Two 100g pouches of slow-roasted makhana, for double the crunch.',
    fullDescription: FULL_DESC,
    weight: '2 × 100 g',
    grams: 200,
    packs: 2,
    flavours: ['cheese'], // pack contains a Cheese Mania Masala sachet
    price: null, // TODO(client)
    mrp: null,
    badge: 'Combo',
    images: { front: combo2, back: packetBack, gallery: [combo2, packet100g, packetBack, lifestyleClassicSq, lifestyleCheeseSq] },
    ...COMMON,
    links: {
      amazon: 'https://amzn.in/d/0dXK7x4I',
      flipkart: null,
      meesho:
        'https://www.meesho.com/foxbowl-cheese-makhana-100g-pack-2-crunchy-roasted-phool-makhana-healthy-weight-loss-snack-gluten-free-high-protein-fox-nuts/p/d5iy18?ms=2&source=Meri+Shop',
    },
  },
  {
    slug: 'roasted-makhana-combo-3',
    family: 'cheese',
    kind: 'combo',
    name: 'Classic Makhana Super Saver, Pack of 3', // TODO(client): Meesho listing says "Cheese Makhana"
    highlight: 'Super saver pack',
    description: 'Three 100g pouches of slow-roasted makhana, enough for the whole family.',
    fullDescription: FULL_DESC,
    weight: '3 × 100 g',
    grams: 300,
    packs: 3,
    flavours: ['cheese'], // pack contains a Cheese Mania Masala sachet
    price: null, // TODO(client)
    mrp: null,
    badge: 'Best value',
    images: { front: combo3, back: packetBack, gallery: [combo3, packet100g, packetBack, lifestyleCheeseSq, lifestyleClassicSq] },
    ...COMMON,
    links: {
      amazon: 'https://amzn.in/d/05FFS38i',
      flipkart: null,
      meesho:
        'https://www.meesho.com/cheese-makhana-pack-of-3-100g-each-with-masala-sachet-roasted-fox-nuts-healthy-snack-fresh-cheesy-flavour-weight-management-fasting-diet-daily-nutrition/p/d6ot1c?ms=2&source=Meri+Shop',
    },
  },
  ...(
    [
      ['peri-peri', 'Peri Peri Makhana', 'Fiery and tangy', 'Slow-roasted makhana tossed in a bright peri peri seasoning of chilli, garlic and a squeeze of tang.'],
      ['cream-onion', 'Cream & Onion Makhana', 'Cool and savoury', 'Slow-roasted makhana dusted with creamy onion and herbs, mellow and moreish.'],
      ['pudina', 'Pudina (Mint) Makhana', 'Fresh and cooling', 'Slow-roasted makhana with a cooling pudina (mint) seasoning and a hint of chaat masala.'],
    ] as const
  ).map(
    ([flavour, name, highlight, description]): Product => ({
      slug: `${flavour}-makhana`,
      family: flavour,
      kind: 'single',
      name, // TODO(client): confirm name
      highlight,
      description, // TODO(client): confirm copy
      fullDescription: FULL_DESC,
      weight: null, // TODO(client): pack size
      grams: null,
      packs: 1,
      flavours: [flavour],
      price: null, // TODO(client)
      mrp: null,
      badge: 'New',
      images: { front: packetFront, back: packetBack, gallery: [packetFront, packetBack, lifestyleCheeseSq, lifestyleClassicSq], placeholder: true }, // TODO: real packet photo
      ...COMMON,
      ingredients: '100% organic makhana (fox nuts), seasoning', // TODO(client): full ingredients
      links: { amazon: null, flipkart: null, meesho: null }, // TODO(client)
    }),
  ),
]

/** Display order is the order used in the story (Scene 6) and in shop filters. */
export const FLAVOUR_LABELS: Record<Flavour, string> = {
  cheese: 'Cheese',
  'peri-peri': 'Peri Peri',
  'cream-onion': 'Cream & Onion',
  pudina: 'Pudina (Mint)',
}
export const FLAVOURS = Object.keys(FLAVOUR_LABELS) as Flavour[]

export const getProduct = (slug: string) => products.find(p => p.slug === slug)

/** Packet colour accents (also used for the story's flavour chips). */
export const FLAVOUR_ACCENT: Record<Flavour, string> = { cheese: '#f5b335', 'peri-peri': '#d23a22', 'cream-onion': '#7fae4f', pudina: '#3fae7a' }

/** TODO(client): confirm the taste profile of each flavour. */
export const FLAVOUR_TASTE: Record<Flavour, Taste> = {
  cheese: { heat: 1, tang: 1, savoury: 5, freshness: 1 },
  'peri-peri': { heat: 5, tang: 4, savoury: 3, freshness: 1 },
  'cream-onion': { heat: 1, tang: 2, savoury: 4, freshness: 3 },
  pudina: { heat: 2, tang: 3, savoury: 2, freshness: 5 },
}
export const TASTE_LABELS: Record<keyof Taste, string> = { heat: 'Heat', tang: 'Tang', savoury: 'Savoury', freshness: 'Freshness' }

/** Every SKU of a flavour, smallest first (size picker). */
export const familyOf = (p: Product) =>
  products.filter(x => x.family === p.family).sort((a, b) => (a.grams ?? 0) - (b.grams ?? 0) || a.packs - b.packs)

/** Short size label for pickers: "100 g", "Pack of 2". */
export const sizeLabel = (p: Product) => (p.packs > 1 ? `Pack of ${p.packs}` : (p.weight ?? 'Size TBC'))

export type SizeFilter = '100g' | '200g' | 'combo'
export const SIZE_FILTERS: { id: SizeFilter; label: string }[] = [
  { id: '100g', label: '100 g' },
  { id: '200g', label: '200 g' },
  { id: 'combo', label: 'Combos' },
]
export const matchesSize = (p: Product, size: SizeFilter) =>
  size === 'combo' ? p.kind === 'combo' : p.kind === 'single' && p.grams === (size === '100g' ? 100 : 200)

/** Build-your-combo pouches (one flavour each). TODO(client): pouch size and combo price. */
export const COMBO_SIZES = [2, 3] as const

export const formatPrice = (p: number | null) =>
  p === null ? 'Price coming soon' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)

export const formatWeight = (p: Pick<Product, 'weight'>) => p.weight ?? 'Size TBC'
