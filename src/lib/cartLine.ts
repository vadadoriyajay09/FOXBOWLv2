import { FLAVOUR_LABELS, formatPrice, getProduct, products, type Flavour } from '@/data/products'
import { COMBO_SLUG, type CartLine } from '@/store/cart'
import { whatsappUrl } from '@/data/site'
import combo3 from '@/assets/packets/combo-3.webp'
import combo2 from '@/assets/packets/combo-2.webp'
import { packetThumb } from './responsive'

export interface LineView {
  title: string
  subtitle: string
  image: string
  href: string
  /** unit price, null while unconfirmed */
  price: number | null
}

const shortFlavour = (f: Flavour) => FLAVOUR_LABELS[f].replace(/ \(.*\)$/, '')

/** Resolve a cart line to what the drawer shows. Unknown slugs (removed products) return null. */
export function viewLine(line: CartLine): LineView | null {
  if (line.slug === COMBO_SLUG && line.combo) {
    const n = line.combo.length
    // TODO(client): combo price. Until then it is the sum of the pouches when all are priced.
    const parts = line.combo.map(f => products.find(p => p.family === f && p.kind === 'single' && p.grams === 100) ?? products.find(p => p.family === f && p.kind === 'single'))
    const price = parts.every(p => p?.price != null) ? parts.reduce((t, p) => t + (p!.price as number), 0) : null
    return { title: `Your combo, pack of ${n}`, subtitle: line.combo.map(shortFlavour).join(' · '), image: n >= 3 ? combo3 : combo2, href: '/shop#build-your-combo', price }
  }
  const p = getProduct(line.slug)
  if (!p) return null
  return { title: p.name, subtitle: p.packs > 1 ? `Pack of ${p.packs}` : (p.weight ?? 'Size TBC'), image: packetThumb(p.images.front), href: `/product/${p.slug}`, price: p.price }
}

export function cartTotals(lines: CartLine[]) {
  const views = lines.map(l => ({ line: l, view: viewLine(l) })).filter((x): x is { line: CartLine; view: LineView } => !!x.view)
  const allPriced = views.every(v => v.view.price != null)
  const subtotal = allPriced ? views.reduce((t, v) => t + (v.view.price as number) * v.line.qty, 0) : null
  return { views, subtotal, allPriced }
}

/** Until checkout exists, the order goes to Foxbowl on WhatsApp with the cart written out. */
export function whatsappOrderUrl(lines: CartLine[]) {
  const { views, subtotal } = cartTotals(lines)
  const rows = views.map(({ line, view }) => `• ${line.qty} × ${view.title} (${view.subtitle})`)
  const total = subtotal != null ? `\nSubtotal: ${formatPrice(subtotal)}` : ''
  return whatsappUrl(`Hi Foxbowl! I'd like to order:\n${rows.join('\n')}${total}\n\nPlease share the total and delivery details.`)
}

