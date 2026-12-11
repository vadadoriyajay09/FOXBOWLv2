import { m, useReducedMotion } from 'framer-motion'
import { COMPARISON } from '@/data/site'
import { Reveal, SectionHeading } from './Reveal'
import m2 from '@/assets/cutouts/makhana-2.webp'

/** Bars grow from the left (scaleX) when the section scrolls in. Dark roasted backdrop like the kadai scene. */
export function MakhanaVsChips() {
  const reduced = useReducedMotion()
  return (
    <section id="makhana-vs-chips" aria-labelledby="vs-title" className="relative overflow-hidden bg-kadai-900 py-24 text-cream-50 md:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 55% 60% at 85% 20%, rgba(210,86,28,0.28), rgba(210,86,28,0) 70%)' }} />
      <img src={m2} alt="" aria-hidden loading="lazy" decoding="async" className="pointer-events-none absolute -right-16 top-10 hidden w-[340px] rotate-12 opacity-90 drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)] lg:block" />

      <div className="container-site relative">
        <SectionHeading id="vs-title" tone="dark" eyebrow="Makhana vs chips" title={<>Same crunch. <em className="text-fox-300">Better snack.</em></>} intro="How 100g of Foxbowl makhana compares with 100g of regular salted potato chips." />

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <ul className="space-y-10">
            {COMPARISON.rows.map((row, i) => {
              const max = Math.max(row.foxbowl, row.chips) * 1.08
              return (
                <Reveal as="li" key={row.label} delay={i * 0.08}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-2xl">{row.label}</h3>
                    <p className="text-sm text-cream-200/60">{row.better === 'higher' ? 'Higher is better' : 'Lower is lighter'}</p>
                  </div>
                  <div className="mt-4 space-y-3">
                    {(['foxbowl', 'chips'] as const).map(k => (
                      <div key={k} className="grid grid-cols-[6.5rem_1fr_4.5rem] items-center gap-3 md:grid-cols-[8rem_1fr_5rem]">
                        <span className={`text-sm ${k === 'foxbowl' ? 'font-semibold text-cream-50' : 'text-cream-200/70'}`}>{k === 'foxbowl' ? 'Foxbowl' : 'Potato chips'}</span>
                        <span className="h-3.5 overflow-hidden rounded-full bg-cream-50/8">
                          <m.span
                            className={`block h-full origin-left rounded-full ${k === 'foxbowl' ? 'bg-gradient-to-r from-fox-600 to-fox-300' : 'bg-cream-200/35'}`}
                            style={{ width: `${(row[k] / max) * 100}%` }}
                            initial={{ scaleX: reduced ? 1 : 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                            transition={{ duration: 1.4, delay: 0.15 + (k === 'chips' ? 0.15 : 0) + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </span>
                        <span className={`text-right font-display text-lg tabular-nums ${k === 'foxbowl' ? 'text-fox-300' : 'text-cream-200/70'}`}>
                          {row[k]}
                          <span className="ml-0.5 text-xs">{row.unit}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </Reveal>
              )
            })}
          </ul>

          <Reveal delay={0.15}>
            <dl className="divide-y divide-cream-50/10 rounded-[1.75rem] bg-cream-50/[0.04] p-6 ring-1 ring-cream-50/10 md:p-8">
              {COMPARISON.facts.map(f => (
                <div key={f.label} className="grid grid-cols-2 gap-4 py-5 first:pt-0 last:pb-0">
                  <dt className="col-span-2 eyebrow text-cream-200/55">{f.label}</dt>
                  <dd className="font-display text-xl text-cream-50">
                    <span className="mb-1 block font-sans text-xs text-fox-300">Foxbowl</span>
                    {f.foxbowl}
                  </dd>
                  <dd className="text-cream-200/70">
                    <span className="mb-1 block text-xs text-cream-200/50">Potato chips</span>
                    {f.chips}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-cream-200/50">{COMPARISON.note}</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
