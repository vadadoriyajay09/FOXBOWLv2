import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import {
  FLAVOUR_ACCENT,
  FLAVOUR_LABELS,
  FLAVOUR_TASTE,
  TASTE_LABELS,
  familyOf,
  formatPrice,
  getProduct,
  products,
  sizeLabel,
  type Product,
  type Taste,
} from '@/data/products'
import { recipesFor } from '@/data/recipes'
import { PRODUCT_REVIEWS } from '@/data/site'
import { useCart, MAX_QTY } from '@/store/cart'
import { ProductCard } from '@/components/product/ProductCard'
import { RecipeCard } from '@/components/recipes/RecipeCard'
import { Reveal, SectionHeading } from '@/components/home/Reveal'
import lifestyleCheeseSq from '@/assets/story/square/lifestyle-cheese.webp'
import lifestyleClassicSq from '@/assets/story/square/lifestyle-classic.webp'
import { NotFoundPage } from './NotFoundPage'
import { usePageMeta } from '@/lib/meta'
import { packetImg, packetThumb } from '@/lib/responsive'

const PHOTOS = new Set([lifestyleCheeseSq, lifestyleClassicSq])

export function ProductPage() {
  const { slug = '' } = useParams()
  const product = getProduct(slug)
  if (!product) return <NotFoundPage />
  // key: switching size resets gallery and quantity
  return <ProductView key={product.slug} product={product} />
}

function ProductView({ product: p }: { product: Product }) {
  const reduced = useReducedMotion()
  const gallery = [p.images.front, p.images.back, ...p.images.gallery.filter(src => src !== p.images.front && src !== p.images.back)]
  const [index, setIndex] = useState(0)
  const [qty, setQty] = useState(1)
  const add = useCart(s => s.add)
  const openCart = useCart(s => s.open)
  const buyRef = useRef<HTMLDivElement>(null)
  const [showSticky, setShowSticky] = useState(false)

  const family = familyOf(p)
  const taste = FLAVOUR_TASTE[p.family]
  const related = [...products.filter(x => x.family !== p.family), ...products.filter(x => x.family === p.family && x.slug !== p.slug)].slice(0, 3)
  const avg = PRODUCT_REVIEWS.reduce((t, r) => t + r.rating, 0) / PRODUCT_REVIEWS.length
  const marketplaces = (
    [
      ['Amazon', p.links.amazon],
      ['Flipkart', p.links.flipkart],
      ['Meesho', p.links.meesho],
    ] as [string, string | null][]
  ).filter((m): m is [string, string] => !!m[1])

  const addToBowl = () => {
    add(p.slug, qty)
    openCart()
  }

  // mobile sticky bar: shown once the main buy row has scrolled away
  useEffect(() => {
    const el = buyRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  usePageMeta(p.name, `${p.description} ${p.weight ? `${p.weight}. ` : ''}14g protein per 100g, roasted not fried, no palm oil.`)

  const src = gallery[index]
  const isPhoto = PHOTOS.has(src)
  const side = index === 0 ? 'front' : index === 1 ? 'back' : null

  return (
    <>
      <section className="container-site grid grid-cols-[minmax(0,1fr)] gap-10 pt-28 pb-20 md:pt-36 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        {/* gallery */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-gradient-to-b from-cream-200 to-cream-300/60">
            <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 38%, ${FLAVOUR_ACCENT[p.family]}40, transparent 62%)` }} />
            <AnimatePresence mode="wait" initial={false}>
              <m.img
                key={src}
                {...(isPhoto ? { src } : packetImg(src, '(max-width: 1023px) 90vw, 600px'))}
                alt={side ? `${p.name}, ${side} of pack` : `${FLAVOUR_LABELS[p.family]} makhana served in a bowl`}
                className={`absolute inset-0 h-full w-full ${isPhoto ? 'object-cover' : 'object-contain p-[9%] drop-shadow-[0_35px_35px_rgba(92,52,39,0.3)]'}`}
                initial={reduced ? { opacity: 0 } : { opacity: 0, rotateY: side ? -70 : 0, scale: side ? 1 : 1.04 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, rotateY: side ? 70 : 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformPerspective: 1200 }}
              />
            </AnimatePresence>
            {p.badge && <span className="absolute left-5 top-5 rounded-full bg-cream-50 px-3 py-1 text-xs font-semibold text-cocoa-700">{p.badge}</span>}
            {p.images.placeholder && !isPhoto && <span className="absolute right-5 top-5 rounded-full bg-cream-50/80 px-3 py-1 text-[11px] font-medium text-cocoa-700/80">Packet photo coming soon</span>}

            <div className="absolute bottom-5 right-5 inline-flex rounded-full bg-cream-50/90 p-1 text-sm shadow-[0_10px_30px_-12px_rgba(92,52,39,0.5)] backdrop-blur" role="group" aria-label="Packet side">
              {(['front', 'back'] as const).map((s, i) => (
                <button key={s} type="button" aria-pressed={index === i} onClick={() => setIndex(i)} className={`rounded-full px-4 py-1.5 font-medium capitalize transition-colors ${index === i ? 'bg-ink text-cream-50' : 'hover:bg-cream-200'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-4 flex gap-3 overflow-x-auto pb-1" aria-label="Product images">
            {gallery.map((g, i) => (
              <li key={g + i} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show image ${i + 1} of ${gallery.length}`}
                  aria-current={index === i}
                  className={`h-20 w-20 overflow-hidden rounded-2xl bg-cream-200 ring-2 transition-[box-shadow,opacity] md:h-24 md:w-24 ${index === i ? 'ring-fox-500' : 'opacity-70 ring-transparent hover:opacity-100'}`}
                >
                  <img src={packetThumb(g)} alt="" loading="lazy" className={`h-full w-full ${PHOTOS.has(g) ? 'object-cover' : 'object-contain p-2'}`} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* buy box */}
        <div>
          <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
            <Link to="/shop" className="hover:text-fox-600">
              Shop
            </Link>
            <span aria-hidden> / </span>
            <Link to={`/shop?flavour=${p.family}`} className="hover:text-fox-600">
              {FLAVOUR_LABELS[p.family]}
            </Link>
          </nav>
          <h1 className="mt-4 text-[clamp(2.3rem,4.4vw,3.6rem)] leading-[1.04]">{p.name}</h1>
          <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-ink-soft hover:text-fox-600">
            <Stars value={avg} /> {avg.toFixed(1)} · {PRODUCT_REVIEWS.length} reviews
          </a>
          <p className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-3xl">{formatPrice(p.price)}</span>
            {p.mrp != null && p.price != null && p.mrp > p.price && <span className="text-ink-soft line-through">{formatPrice(p.mrp)}</span>}
          </p>
          <p className="mt-6 text-lg leading-relaxed text-ink-soft">{p.description}</p>

          {/* size */}
          <fieldset className="mt-8">
            <legend className="eyebrow text-ink-soft">Size</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {family.map(f => (
                <Link
                  key={f.slug}
                  to={`/product/${f.slug}`}
                  replace
                  preventScrollReset
                  state={{ keepScroll: true }}
                  aria-current={f.slug === p.slug ? 'page' : undefined}
                  className={`rounded-2xl px-4 py-3 text-left ring-1 transition-colors ${f.slug === p.slug ? 'bg-ink text-cream-50 ring-ink' : 'bg-cream-50 ring-line hover:ring-ink/40'}`}
                >
                  <span className="block text-sm font-semibold">{sizeLabel(f)}</span>
                  <span className={`block text-xs ${f.slug === p.slug ? 'text-cream-200/80' : 'text-ink-soft'}`}>{f.packs > 1 ? `${f.packs} × 100 g` : formatPrice(f.price)}</span>
                </Link>
              ))}
            </div>
          </fieldset>

          {/* quantity + add */}
          <div ref={buyRef} className="mt-8 flex flex-wrap items-center gap-4">
            <QtyStepper qty={qty} setQty={setQty} />
            <button type="button" className="btn btn-primary flex-1 justify-center sm:flex-none sm:px-10" onClick={addToBowl}>
              Add to bowl
            </button>
          </div>

          {marketplaces.length > 0 && (
            <p className="mt-5 text-sm text-ink-soft">
              Also on{' '}
              {marketplaces.map(([name, url], i) => (
                <span key={name}>
                  {i > 0 && (i === marketplaces.length - 1 ? ' and ' : ', ')}
                  <a href={url} target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline underline-offset-4 hover:text-fox-600">
                    {name}
                  </a>
                </span>
              ))}
            </p>
          )}

          <ul className="mt-8 grid grid-cols-2 gap-3 text-sm">
            {['14g protein per 100g', 'Roasted, never fried', 'No palm oil', 'Gluten free'].map(b => (
              <li key={b} className="flex items-center gap-2 rounded-2xl bg-cream-50 px-4 py-3 ring-1 ring-line">
                <span aria-hidden className="text-fox-500">✓</span> {b}
              </li>
            ))}
          </ul>

          {/* taste meter */}
          <div className="mt-12">
            <h2 className="text-2xl">Taste meter</h2>
            <dl className="mt-5 space-y-4">
              {(Object.keys(TASTE_LABELS) as (keyof Taste)[]).map((k, i) => (
                <div key={k} className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-4">
                  <dt className="text-sm text-ink-soft">{TASTE_LABELS[k]}</dt>
                  <dd className="flex gap-1.5">
                    <span className="sr-only">{taste[k]} out of 5</span>
                    {Array.from({ length: 5 }, (_, j) => (
                      <m.span
                        key={j}
                        aria-hidden
                        className="h-2.5 flex-1 origin-left rounded-full"
                        style={{ background: j < taste[k] ? FLAVOUR_ACCENT[p.family] : 'var(--color-cream-300)' }}
                        initial={{ scaleX: reduced ? 1 : 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: i * 0.08 + j * 0.06, ease: [0.22, 1, 0.36, 1] }}
                      />
                    ))}
                  </dd>
                  <dd aria-hidden className="text-right text-sm tabular-nums text-ink-soft">{taste[k]}/5</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* nutrition */}
          <div className="mt-12">
            <h2 className="text-2xl">
              Nutrition <span className="font-sans text-base font-normal text-ink-soft">per 100 g</span>
            </h2>
            <table className="mt-4 w-full text-sm">
              <tbody>
                {p.nutrition.map(n => (
                  <tr key={n.label} className="border-b border-line">
                    <th scope="row" className="py-3 text-left font-normal text-ink-soft">
                      {n.label}
                    </th>
                    <td className="py-3 text-right font-medium tabular-nums">{n.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 divide-y divide-line border-y border-line">
            {[
              ['Ingredients', p.ingredients],
              ['Storage', p.storage],
              ['About this makhana', p.fullDescription],
            ].map(([title, body]) => (
              <details key={title} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">
                  {title}
                  <span aria-hidden className="text-xl text-ink-soft transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-ink-soft">{body}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* recipes */}
      <section aria-labelledby="pp-recipes" className="bg-cream-50 py-20 md:py-28">
        <div className="container-site">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading id="pp-recipes" eyebrow="Recipes" title={<>Make more of <em className="text-fox-600">every pack</em>.</>} />
            <Reveal>
              <Link to="/recipes" className="btn btn-ghost">
                All recipes <span aria-hidden>→</span>
              </Link>
            </Reveal>
          </div>
          <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {recipesFor(p.family).map((r, i) => (
              <Reveal as="li" key={r.slug} delay={i * 0.08}>
                <RecipeCard recipe={r} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* reviews (placeholders) */}
      <section id="reviews" aria-labelledby="pp-reviews" className="scroll-mt-24 py-20 md:py-28">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <SectionHeading id="pp-reviews" eyebrow="Reviews" title="What snackers say." />
            <Reveal className="mt-6 flex items-center gap-4">
              <span className="font-display text-6xl">{avg.toFixed(1)}</span>
              <span>
                <Stars value={avg} />
                <span className="mt-1 block text-sm text-ink-soft">{PRODUCT_REVIEWS.length} reviews</span>
              </span>
            </Reveal>
          </div>
          <ul className="grid gap-5 md:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {PRODUCT_REVIEWS.map((r, i) => (
              <Reveal as="li" key={i} delay={i * 0.08} className="rounded-[1.5rem] bg-cream-50 p-6 ring-1 ring-line">
                <Stars value={r.rating} />
                <h3 className="mt-3 text-xl leading-snug">{r.title}</h3>
                <p className="mt-2 text-ink-soft">{r.body}</p>
                <p className="mt-4 text-sm text-ink-soft">
                  {r.name}, {r.place}
                </p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* you may also like */}
      <section aria-labelledby="pp-related" className="border-t border-line py-20 md:py-28">
        <div className="container-site">
          <SectionHeading id="pp-related" eyebrow="You may also like" title="Try another flavour." />
          <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r, i) => (
              <Reveal as="li" key={r.slug} delay={i * 0.08}>
                <ProductCard product={r} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* room for the sticky bar so it never covers the footer */}
      <div aria-hidden className="h-20 lg:hidden" />

      {/* mobile sticky add to cart */}
      <AnimatePresence>
        {showSticky && (
          <m.div
            className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream-50/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-3">
              <img src={packetThumb(p.images.front)} alt="" className="h-12 w-12 shrink-0 rounded-xl bg-cream-200 object-contain p-1" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{FLAVOUR_LABELS[p.family]} · {sizeLabel(p)}</p>
                <p className="text-xs text-ink-soft">{formatPrice(p.price)}</p>
              </div>
              <button type="button" className="btn btn-primary shrink-0 px-5" onClick={addToBowl}>
                Add {qty > 1 ? `${qty} ` : ''}to bowl
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  )
}

function QtyStepper({ qty, setQty }: { qty: number; setQty: (fn: (q: number) => number) => void }) {
  return (
    <div className="flex items-center rounded-full bg-cream-50 ring-1 ring-line">
      <button type="button" className="grid h-12 w-12 place-items-center rounded-full hover:bg-cream-200 disabled:opacity-40" disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease quantity">
        −
      </button>
      <span className="w-8 text-center tabular-nums" aria-live="polite" aria-label={`Quantity ${qty}`}>
        {qty}
      </span>
      <button type="button" className="grid h-12 w-12 place-items-center rounded-full hover:bg-cream-200 disabled:opacity-40" disabled={qty >= MAX_QTY} onClick={() => setQty(q => Math.min(MAX_QTY, q + 1))} aria-label="Increase quantity">
        +
      </button>
    </div>
  )
}

function Stars({ value }: { value: number }) {
  return (
    <span className="relative inline-block text-base leading-none tracking-[0.1em]" role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      <span className="text-cream-300">★★★★★</span>
      <span className="absolute inset-0 overflow-hidden text-fox-500" style={{ width: `${(value / 5) * 100}%` }}>
        ★★★★★
      </span>
    </span>
  )
}
