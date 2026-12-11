import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { FLAVOUR_ACCENT, FLAVOUR_LABELS, FLAVOURS, SIZE_FILTERS, matchesSize, products, type Flavour, type Product, type SizeFilter } from '@/data/products'
import { ProductCard } from '@/components/product/ProductCard'
import { PageIntro } from '@/components/PageIntro'
import { BuildCombo } from '@/components/shop/BuildCombo'
import { usePageMeta } from '@/lib/meta'

const PRICE_FILTERS = [
  { id: 'under-200', label: 'Under ₹200', test: (p: number) => p < 200 },
  { id: '200-400', label: '₹200 – ₹400', test: (p: number) => p >= 200 && p <= 400 },
  { id: 'over-400', label: 'Over ₹400', test: (p: number) => p > 400 },
] as const
type PriceFilter = (typeof PRICE_FILTERS)[number]['id']

const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'size-asc', label: 'Size: small to large' },
  { id: 'name', label: 'Name' },
] as const
type Sort = (typeof SORTS)[number]['id']

const HAS_PRICES = products.some(p => p.price != null)

/** "?flavour=cheese,pudina&size=combo" and repeated params both work. */
function readList<T extends string>(params: URLSearchParams, key: string, allowed: readonly T[]): T[] {
  return params
    .getAll(key)
    .flatMap(v => v.split(','))
    .filter((v): v is T => (allowed as readonly string[]).includes(v))
}

function sortProducts(list: Product[], sort: Sort) {
  const byPrice = (dir: 1 | -1) => (a: Product, b: Product) => (a.price == null ? 1 : b.price == null ? -1 : (a.price - b.price) * dir)
  const copy = [...list]
  if (sort === 'price-asc') return copy.sort(byPrice(1))
  if (sort === 'price-desc') return copy.sort(byPrice(-1))
  if (sort === 'size-asc') return copy.sort((a, b) => (a.grams ?? Infinity) - (b.grams ?? Infinity))
  if (sort === 'name') return copy.sort((a, b) => a.name.localeCompare(b.name))
  return copy
}

export function ShopPage() {
  const [params, setParams] = useSearchParams()
  const reduced = useReducedMotion()
  const [showFilters, setShowFilters] = useState(false)
  usePageMeta(
    'Shop roasted makhana',
    'Shop Foxbowl roasted makhana in Cheese, Peri Peri, Cream & Onion and Pudina. Single pouches, value combos, or build your own mix. Roasted, never fried.',
  )

  const flavours = readList(params, 'flavour', FLAVOURS)
  const sizes = readList(params, 'size', SIZE_FILTERS.map(s => s.id))
  const prices = readList(params, 'price', PRICE_FILTERS.map(p => p.id))
  const sort = (SORTS.find(s => s.id === params.get('sort'))?.id ?? 'featured') as Sort
  const active = flavours.length + sizes.length + prices.length

  const list = useMemo(() => {
    const filtered = products.filter(
      p =>
        (!flavours.length || flavours.includes(p.family)) &&
        (!sizes.length || sizes.some(s => matchesSize(p, s))) &&
        (!prices.length || (p.price != null && prices.some(id => PRICE_FILTERS.find(f => f.id === id)!.test(p.price!)))),
    )
    return sortProducts(filtered, sort)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  // functional updates, so quick successive clicks never work from a stale query
  const toggle = <T extends string>(key: string, _current: T[], v: T) =>
    setParams(
      prev => {
        const next = new URLSearchParams(prev)
        const cur = next.getAll(key).flatMap(x => x.split(',')).filter(Boolean)
        const values = cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v]
        next.delete(key)
        if (values.length) next.set(key, values.join(','))
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  const clearAll = () => setParams(sort === 'featured' ? {} : { sort }, { replace: true, preventScrollReset: true })

  const chip = (on: boolean) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ring-1 transition-colors ${on ? 'bg-ink text-cream-50 ring-ink' : 'bg-cream-50 text-ink ring-line hover:ring-ink/40'}`

  const filters = (
    <div className="space-y-7">
      <fieldset>
        <legend className="eyebrow text-ink-soft">Flavour</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {FLAVOURS.map((f: Flavour) => (
            <button key={f} type="button" aria-pressed={flavours.includes(f)} onClick={() => toggle('flavour', flavours, f)} className={chip(flavours.includes(f))}>
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: FLAVOUR_ACCENT[f] }} />
              {FLAVOUR_LABELS[f]}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow text-ink-soft">Size</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {SIZE_FILTERS.map(s => (
            <button key={s.id} type="button" aria-pressed={sizes.includes(s.id)} onClick={() => toggle<SizeFilter>('size', sizes, s.id)} className={chip(sizes.includes(s.id))}>
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset disabled={!HAS_PRICES}>
        <legend className="eyebrow text-ink-soft">Price</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRICE_FILTERS.map(p => (
            <button key={p.id} type="button" aria-pressed={prices.includes(p.id)} onClick={() => toggle<PriceFilter>('price', prices, p.id)} className={`${chip(prices.includes(p.id))} disabled:opacity-40`}>
              {p.label}
            </button>
          ))}
        </div>
        {!HAS_PRICES && <p className="mt-2 text-xs text-ink-soft">Prices coming soon.</p>}
      </fieldset>
    </div>
  )

  return (
    <>
      <PageIntro eyebrow="Shop" title={<>Roasted, <em className="text-fox-600">never fried</em>.</>}>
        Hand-gathered lotus seeds from Bihar, slow-roasted in small batches. Four flavours, single pouches and combos.
      </PageIntro>

      <section className="container-site pb-24 md:pb-32" aria-label="Products">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
          {/* filters: sidebar on desktop, collapsible panel on mobile */}
          <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Filters">
            <button type="button" className="btn btn-ghost w-full justify-between lg:hidden" aria-expanded={showFilters} aria-controls="shop-filters" onClick={() => setShowFilters(v => !v)}>
              Filters{active ? ` (${active})` : ''} <span aria-hidden>{showFilters ? '−' : '+'}</span>
            </button>
            <div id="shop-filters" className={`${showFilters ? 'mt-6 block' : 'hidden'} lg:mt-0 lg:block`}>
              {filters}
              {active > 0 && (
                <button type="button" onClick={clearAll} className="mt-7 text-sm font-medium text-fox-600 underline-offset-4 hover:underline">
                  Clear all filters
                </button>
              )}
            </div>
          </aside>

          <div>
            <h2 className="sr-only">Products</h2>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
              <p className="text-sm text-ink-soft" aria-live="polite">
                {list.length} {list.length === 1 ? 'product' : 'products'}
              </p>
              <label className="flex items-center gap-3 text-sm">
                <span className="text-ink-soft">Sort by</span>
                <select
                  value={sort}
                  onChange={e => {
                    const next = new URLSearchParams(params)
                    if (e.target.value === 'featured') next.delete('sort')
                    else next.set('sort', e.target.value)
                    setParams(next, { replace: true, preventScrollReset: true })
                  }}
                  className="rounded-full bg-cream-50 px-4 py-2 font-medium ring-1 ring-line outline-none focus:ring-2 focus:ring-fox-500"
                >
                  {SORTS.map(s => (
                    <option key={s.id} value={s.id} disabled={!HAS_PRICES && s.id.startsWith('price')}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {list.length === 0 ? (
              <div className="py-24 text-center">
                <p className="font-display text-3xl">No makhana matches those filters.</p>
                <button type="button" onClick={clearAll} className="btn btn-ghost mt-6">
                  Clear filters
                </button>
              </div>
            ) : (
              <m.ul layout={!reduced} className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
                <AnimatePresence mode="popLayout" initial={false}>
                  {list.map((p, i) => (
                    <m.li
                      key={p.slug}
                      layout={!reduced}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <ProductCard product={p} priority={i < 3} />
                    </m.li>
                  ))}
                </AnimatePresence>
              </m.ul>
            )}
          </div>
        </div>
      </section>

      <BuildCombo />
    </>
  )
}
