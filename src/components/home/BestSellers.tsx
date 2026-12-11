import { Link } from 'react-router'
import { products, formatPrice, formatWeight } from '@/data/products'
import { Reveal, SectionHeading } from './Reveal'
import { TiltCard } from './TiltCard'
import { packetImg } from '@/lib/responsive'

const CARD_SIZES = '(max-width: 639px) 80vw, (max-width: 1023px) 40vw, 380px'

/** The three packs we lead with: the order of products.ts (200g, 100g, pack of 2). */
const TOP = products.filter(p => !p.images.placeholder).slice(0, 3)

export function BestSellers() {
  return (
    <section id="best-sellers" tabIndex={-1} aria-labelledby="best-sellers-title" className="relative overflow-hidden py-24 outline-none md:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[60%]" style={{ background: 'radial-gradient(ellipse 60% 70% at 50% 0%, rgba(229,122,31,0.14), rgba(229,122,31,0) 70%)' }} />
      <div className="container-site relative">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading id="best-sellers-title" eyebrow="Best sellers" title={<>The packs everyone <em className="text-fox-600">reorders</em>.</>} intro="Big, crunchy makhana, roasted in small batches and seasoned with real spices." />
          <Reveal>
            <Link to="/shop" className="btn btn-ghost shrink-0">
              See all <span aria-hidden>→</span>
            </Link>
          </Reveal>
        </div>

        <ul className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {TOP.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={i * 0.1}>
              <TiltCard>
                <Link to={`/product/${p.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-cream-200 to-cream-300/70 shadow-[0_30px_60px_-35px_rgba(92,52,39,0.55)]">
                    <div aria-hidden className="absolute inset-x-[12%] bottom-[8%] h-[10%] rounded-[50%] bg-cocoa-900/15 blur-xl" />
                    {p.badge && <span className="absolute left-4 top-4 z-10 rounded-full bg-cream-50 px-3 py-1 text-xs font-semibold text-cocoa-700">{p.badge}</span>}
                    <img {...packetImg(p.images.front, CARD_SIZES)} alt={p.name} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain p-9 transition-[opacity,transform] duration-700 ease-soft group-hover:scale-[1.04] group-hover:opacity-0" />
                    <img {...packetImg(p.images.back, CARD_SIZES)} alt="" aria-hidden loading="lazy" decoding="async" className="absolute inset-0 h-full w-full scale-[1.03] object-contain p-9 opacity-0 transition-[opacity,transform] duration-700 ease-soft group-hover:scale-100 group-hover:opacity-100" />
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-4 px-1">
                    <div>
                      <h3 className="text-xl leading-snug transition-colors group-hover:text-fox-600">{p.name}</h3>
                      <p className="mt-1 text-sm text-ink-soft">
                        {formatWeight(p)} · {p.highlight}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold">{formatPrice(p.price)}</p>
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
