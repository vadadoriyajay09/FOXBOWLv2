import { TESTIMONIALS } from '@/data/site'
import { SectionHeading } from './Reveal'

const half = Math.ceil(TESTIMONIALS.length / 2)
const ROWS = [TESTIMONIALS.slice(0, half), TESTIMONIALS.slice(half)]

/**
 * Two rows of reviews drifting in opposite directions (CSS transform loop, pauses on hover/focus).
 * Reduced motion: still rows you can scroll sideways.
 */
export function Testimonials() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="overflow-hidden bg-cream-200/60 py-24 md:py-32">
      <div className="container-site">
        <SectionHeading id="reviews-title" align="center" eyebrow="Reviews" title={<>Bowls emptied <em className="text-fox-600">across India</em>.</>} />
      </div>
      <div className="mt-14 space-y-5">
        {ROWS.map((row, r) => (
          <div key={r} className="marquee group relative overflow-x-auto motion-safe:overflow-x-hidden" style={{ maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)' }}>
            <ul className={`flex w-max motion-safe:animate-[marquee_60s_linear_infinite] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] ${r % 2 ? 'motion-safe:[animation-direction:reverse]' : ''}`}>
              {/* the list twice, so the loop is seamless; the copy is hidden from screen readers */}
              {[...row, ...row].map((t, i) => (
                <li key={i} aria-hidden={i >= row.length || undefined} className="mr-5 w-[min(80vw,380px)] shrink-0 rounded-[1.5rem] bg-cream-50 p-6 ring-1 ring-line">
                  <p aria-hidden className="text-fox-500">★★★★★</p>
                  <blockquote className="mt-3 text-lg leading-snug text-cocoa-900">“{t.quote}”</blockquote>
                  <p className="mt-4 text-sm text-ink-soft">
                    {t.name}, {t.place}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
