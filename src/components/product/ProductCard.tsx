import { Link } from 'react-router'
import { FLAVOUR_ACCENT, FLAVOUR_LABELS, formatPrice, sizeLabel, type Product } from '@/data/products'
import { useCart } from '@/store/cart'
import { packetImg } from '@/lib/responsive'

const CARD_SIZES = '(max-width: 639px) 80vw, (max-width: 1279px) 40vw, 380px'

/** Shop card: hover shows the pack's back side (brief, section 3). The quick-add sits outside the link. */
/** `priority`: the card is above the fold, so its front image loads at once (it is often the LCP). */
export function ProductCard({ product: p, priority = false }: { product: Product; priority?: boolean }) {
  const add = useCart(s => s.add)
  const open = useCart(s => s.open)
  return (
    <article className="group relative">
      <Link to={`/product/${p.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-cream-200 to-cream-300/60 shadow-[0_30px_60px_-40px_rgba(92,52,39,0.6)]">
          <div aria-hidden className="absolute inset-0 opacity-50" style={{ background: `radial-gradient(circle at 50% 35%, ${FLAVOUR_ACCENT[p.family]}33, transparent 60%)` }} />
          <div aria-hidden className="absolute inset-x-[14%] bottom-[7%] h-[9%] rounded-[50%] bg-cocoa-900/15 blur-xl" />
          {p.badge && <span className="absolute left-4 top-4 z-10 rounded-full bg-cream-50 px-3 py-1 text-xs font-semibold text-cocoa-700">{p.badge}</span>}
          <img {...packetImg(p.images.front, CARD_SIZES)} alt={p.name} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" className="absolute inset-0 h-full w-full object-contain p-9 transition-[opacity,transform] duration-700 ease-soft group-hover:scale-[1.04] group-hover:opacity-0" />
          <img {...packetImg(p.images.back, CARD_SIZES)} alt="" aria-hidden loading="lazy" decoding="async" className="absolute inset-0 h-full w-full scale-[1.03] object-contain p-9 opacity-0 transition-[opacity,transform] duration-700 ease-soft group-hover:scale-100 group-hover:opacity-100" />
          {p.images.placeholder && <span className="absolute inset-x-0 bottom-4 text-center text-[11px] font-medium text-cocoa-700/70">Packet photo coming soon</span>}
        </div>
        <div className="mt-5 flex items-start justify-between gap-4 px-1 pr-14">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: FLAVOUR_ACCENT[p.family] }} />
              {FLAVOUR_LABELS[p.family]} · {sizeLabel(p)}
            </p>
            <h3 className="mt-1.5 text-xl leading-snug transition-colors group-hover:text-fox-600">{p.name}</h3>
            <p className="mt-1 text-sm font-semibold">{formatPrice(p.price)}</p>
          </div>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => {
          add(p.slug)
          open()
        }}
        aria-label={`Add ${p.name} to bowl`}
        className="absolute right-1 bottom-1 grid h-11 w-11 place-items-center rounded-full bg-ink text-cream-50 transition-[background-color,transform] duration-300 hover:scale-105 hover:bg-fox-500"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </article>
  )
}
