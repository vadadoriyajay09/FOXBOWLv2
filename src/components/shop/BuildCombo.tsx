import { useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { COMBO_SIZES, FLAVOUR_ACCENT, FLAVOUR_LABELS, FLAVOURS, type Flavour } from '@/data/products'
import { useCart } from '@/store/cart'
import { Reveal } from '@/components/home/Reveal'
import m1 from '@/assets/cutouts/makhana-1.webp'
import m2 from '@/assets/cutouts/makhana-2.webp'
import m3 from '@/assets/cutouts/makhana-3.webp'
import m4 from '@/assets/cutouts/makhana-4.webp'

const ART: Record<Flavour, string> = { cheese: m1, 'peri-peri': m2, 'cream-onion': m3, pudina: m4 }
const NOTE: Record<Flavour, string> = { cheese: 'Rich and cheesy', 'peri-peri': 'Fiery and tangy', 'cream-onion': 'Cool and savoury', pudina: 'Fresh and cooling' }
const short = (f: Flavour) => FLAVOUR_LABELS[f].replace(/ \(.*\)$/, '')

/** Pick 2 or 3 pouches in any flavours; the bundle goes into the cart as one line. */
export function BuildCombo() {
  const [size, setSize] = useState<(typeof COMBO_SIZES)[number]>(3)
  const [picks, setPicks] = useState<Flavour[]>([])
  const addCombo = useCart(s => s.addCombo)
  const open = useCart(s => s.open)
  const full = picks.length === size

  const pick = (f: Flavour) => setPicks(p => (p.length < size ? [...p, f] : p))
  const changeSize = (n: (typeof COMBO_SIZES)[number]) => {
    setSize(n)
    setPicks(p => p.slice(0, n))
  }

  return (
    <section id="build-your-combo" aria-labelledby="combo-title" className="relative scroll-mt-24 overflow-hidden bg-kadai-900 py-20 text-cream-50 md:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 60% at 15% 10%, rgba(210,86,28,0.3), transparent 70%)' }} />
      <div className="container-site relative grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow text-fox-300">Build your combo</p>
          <h2 id="combo-title" className="mt-3 text-[clamp(2.2rem,4.6vw,3.6rem)] leading-[1.05]">
            Mix your <em className="text-fox-300">own bowl</em>.
          </h2>
          <p className="mt-4 max-w-md text-lg text-cream-200/75">Pick {size} pouches in any flavours. Two of the same? Go for it.</p>

          <div className="mt-8 inline-flex rounded-full bg-cream-50/8 p-1 ring-1 ring-cream-50/15" role="group" aria-label="Combo size">
            {COMBO_SIZES.map(n => (
              <button key={n} type="button" aria-pressed={size === n} onClick={() => changeSize(n)} className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${size === n ? 'bg-cream-50 text-ink' : 'text-cream-100 hover:bg-cream-50/10'}`}>
                Pack of {n}
              </button>
            ))}
          </div>

          {/* slots */}
          <ol className="mt-8 flex gap-3" aria-label="Your combo">
            {Array.from({ length: size }, (_, i) => {
              const f = picks[i]
              return (
                <li key={i} className="relative grid h-28 w-24 place-items-center rounded-2xl border border-dashed border-cream-50/25 md:h-32 md:w-28">
                  <AnimatePresence mode="popLayout">
                    {f ? (
                      <m.button
                        key={f + i}
                        type="button"
                        onClick={() => setPicks(p => p.filter((_, j) => j !== i))}
                        aria-label={`Remove ${short(f)} from combo`}
                        className="group absolute inset-0 grid place-items-center rounded-2xl"
                        style={{ background: `radial-gradient(circle at 50% 40%, ${FLAVOUR_ACCENT[f]}55, ${FLAVOUR_ACCENT[f]}15 70%)` }}
                        initial={{ scale: 0.6, opacity: 0, y: -20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                      >
                        <img src={ART[f]} alt="" loading="lazy" decoding="async" className="w-14 drop-shadow-[0_10px_12px_rgba(0,0,0,0.4)] md:w-16" />
                        <span className="absolute bottom-2 text-[11px] font-semibold">{short(f)}</span>
                        <span aria-hidden className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-cream-50 text-[11px] text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                          ✕
                        </span>
                      </m.button>
                    ) : (
                      <span className="text-sm text-cream-200/40">{i + 1}</span>
                    )}
                  </AnimatePresence>
                </li>
              )
            })}
          </ol>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={!full}
              onClick={() => {
                addCombo(picks)
                setPicks([])
                open()
              }}
              className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              Add combo to bowl
            </button>
            <p className="text-sm text-cream-200/60" aria-live="polite">
              {full ? 'Ready!' : `${size - picks.length} more to pick`}
            </p>
          </div>
          {/* TODO(client): combo pricing */}
          <p className="mt-3 text-xs text-cream-200/45">Combo price coming soon.</p>
        </Reveal>

        <Reveal delay={0.1}>
          <ul className="grid grid-cols-2 gap-4">
            {FLAVOURS.map(f => (
              <li key={f}>
                <button
                  type="button"
                  onClick={() => pick(f)}
                  disabled={full}
                  className="group relative flex h-full w-full flex-col items-start overflow-hidden rounded-[1.5rem] bg-cream-50/[0.05] p-5 text-left ring-1 ring-cream-50/10 transition-[background-color,transform] duration-300 hover:-translate-y-1 hover:bg-cream-50/[0.09] disabled:pointer-events-none disabled:opacity-50 md:p-6"
                >
                  <span aria-hidden className="absolute -right-6 -top-6 h-28 w-28 rounded-full blur-2xl" style={{ background: `${FLAVOUR_ACCENT[f]}55` }} />
                  <img src={ART[f]} alt="" loading="lazy" decoding="async" className="relative w-20 transition-transform duration-500 ease-soft group-hover:-rotate-12 group-hover:scale-110 md:w-24" />
                  <span className="relative mt-4 font-display text-2xl">{short(f)}</span>
                  <span className="relative mt-1 text-sm text-cream-200/65">{NOTE[f]}</span>
                  <span className="relative mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-fox-300">
                    <span aria-hidden>+</span> Add pouch
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
