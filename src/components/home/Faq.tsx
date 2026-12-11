import { useId, useState } from 'react'
import { FAQ } from '@/data/site'
import { Reveal, SectionHeading } from './Reveal'

/** Accordion, one open at a time. Answers stay in the DOM (search engines + find-in-page). */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  const base = useId()
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }

  return (
    <section id="faq" aria-labelledby="faq-title" className="py-24 md:py-32">
      <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="faq-title" eyebrow="FAQ" title={<>Good questions about <em className="text-fox-600">makhana</em>.</>} intro="Health, flavours, storage and delivery. Anything else? Message us on WhatsApp." />
        </div>
        <Reveal>
          <ul className="divide-y divide-line border-y border-line">
            {FAQ.map((f, i) => {
              const isOpen = open === i
              const id = `${base}-${i}`
              return (
                <li key={f.q}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${id}-a`}
                      id={`${id}-q`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-6 py-6 text-left font-display text-xl text-cocoa-900 transition-colors hover:text-fox-600 md:text-2xl"
                    >
                      {f.q}
                      <span aria-hidden className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full ring-1 transition-[transform,background-color] duration-500 ease-soft ${isOpen ? 'rotate-45 bg-fox-500 text-ink ring-fox-500' : 'ring-line'}`}>
                        <span className="absolute h-px w-3.5 bg-current" />
                        <span className="absolute h-3.5 w-px bg-current" />
                      </span>
                    </button>
                  </h3>
                  <div id={`${id}-a`} role="region" aria-labelledby={`${id}-q`} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-soft ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-7 text-ink-soft md:text-lg">{f.a}</p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </Reveal>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </section>
  )
}
